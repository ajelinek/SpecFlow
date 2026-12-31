#!/usr/bin/env python3
"""Read-only inventory of the Claude Code plugins, personal skills and MCP servers that load in a
project, with how often this project's past sessions used each one. Prints JSON. Changes nothing.

Usage: inventory.py [project-root]
"""
import json
import os
import re
import subprocess
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CONFIG = Path(os.environ.get("CLAUDE_CONFIG_DIR", Path.home() / ".claude"))
COMMAND = re.compile(r"<command-name>/?([^<\s]+)</command-name>")


def run(root, *cmd):
    try:
        done = subprocess.run(cmd, cwd=root, capture_output=True, text=True, timeout=120)
        return done.stdout if done.returncode == 0 else ""
    except (OSError, subprocess.TimeoutExpired):
        return ""


def load(path):
    try:
        return json.loads(path.read_text())
    except (OSError, ValueError):
        return {}


def server_key(name):
    """MCP tool names carry the server name with every other character turned into `_`."""
    return re.sub(r"[^A-Za-z0-9_-]", "_", name)


def transcripts(root):
    """Session logs for the project and its git worktrees, subagent logs included."""
    trees = [l[9:] for l in run(root, "git", "worktree", "list", "--porcelain").splitlines()
             if l.startswith("worktree ")]
    slugs = {re.sub(r"[^A-Za-z0-9]", "-", p) for p in [str(root), *trees]}
    return [f for s in slugs for f in (CONFIG / "projects" / s).rglob("*.jsonl")]


def scan(files):
    """Count skill, agent and MCP server use. Only real calls count, not names listed in prompts."""
    skills, agents, servers, seen = Counter(), Counter(), Counter(), set()
    for file in files:
        with file.open(errors="replace") as lines:
            for line in lines:
                if '"tool_use"' not in line and "<command-name>" not in line:
                    continue
                try:
                    entry = json.loads(line)
                except ValueError:
                    continue
                message = entry.get("message") if isinstance(entry, dict) else None
                content = message.get("content") if isinstance(message, dict) else None
                if isinstance(content, str):
                    if entry.get("type") == "user" and entry.get("uuid") not in seen:
                        seen.add(entry.get("uuid"))
                        skills.update(COMMAND.findall(content))
                    continue
                for block in content or []:
                    if not isinstance(block, dict) or block.get("type") != "tool_use":
                        continue
                    if block.get("id") in seen:  # resumed sessions repeat earlier entries
                        continue
                    seen.add(block.get("id"))
                    name, args = block.get("name", ""), block.get("input") or {}
                    if name == "Skill":
                        skills[str(args.get("skill", "")).lstrip("/")] += 1
                    elif name in ("Agent", "Task"):
                        agents[str(args.get("subagent_type", ""))] += 1
                    elif name.startswith("mcp__"):
                        servers[name[5:].split("__")[0]] += 1
    return skills, agents, servers


def plugin_row(root, plugin, usage):
    skills, agents, servers = usage
    name = plugin["id"].rsplit("@", 1)[0]
    text = run(root, "claude", "plugin", "details", plugin["id"])
    cost = re.search(r"Always-on:\s+~([\d,.]+)(k?) tok", text)
    hooks = re.search(r"Hooks \((\d+)\)", text)
    base = Path(plugin.get("installPath") or "/nonexistent")
    # Older sessions may have used the same skills and agents under bare names.
    own = {p.parent.name for p in base.glob("skills/*/SKILL.md")}
    own_agents = {p.stem for p in base.glob("agents/*.md")}
    mine = lambda counts, bare: sum(
        n for k, n in counts.items() if k.startswith(name + ":") or k in bare)
    return {
        "id": plugin["id"],
        "always_on_tokens": round(float(cost[1].replace(",", "")) * (1000 if cost[2] else 1))
        if cost else None,
        "hooks": int(hooks[1]) if hooks else None,
        "skill_uses": mine(skills, own),
        "agent_uses": mine(agents, own_agents),
        "mcp_uses": sum(n for k, n in servers.items()
                        if k.startswith(server_key(f"plugin:{name}:"))),
    }


def main():
    start = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    root = Path(run(start, "git", "rev-parse", "--show-toplevel").strip() or start)
    files = transcripts(root)
    usage = scan(files)

    settings = [load(CONFIG / "settings.json"), load(root / ".claude/settings.json"),
                load(root / ".claude/settings.local.json")]
    overrides = {k: v for s in settings for k, v in (s.get("skillOverrides") or {}).items()}

    try:
        listed = json.loads(run(root, "claude", "plugin", "list", "--json") or "[]")
    except ValueError:
        listed = []
    here = [p for p in listed if not p["id"].endswith("@builtin")]
    with ThreadPoolExecutor(8) as pool:
        plugins = list(pool.map(lambda p: plugin_row(root, p, usage),
                                [p for p in here if p.get("enabled")]))

    skills = []
    for scope, folder in (("user", CONFIG / "skills"), ("project", root / ".claude/skills")):
        for file in sorted(folder.glob("*/SKILL.md")):
            head = file.read_text(errors="replace").split("\n---", 1)[0]
            skills.append({"name": file.parent.name, "scope": scope,
                           "state": overrides.get(file.parent.name, "on"),
                           "approx_tokens": min(len(head), 1600) // 4,
                           "uses": usage[0][file.parent.name]})

    servers = [{"name": m[1], "status": m[2].strip(), "uses": usage[2][server_key(m[1])]}
               for m in re.finditer(r"^(.+?): .* - (.+)$", run(root, "claude", "mcp", "list"), re.M)]

    print(json.dumps({
        "root": str(root),
        "sessions_scanned": len(files),
        "plugins": sorted(plugins, key=lambda p: -(p["always_on_tokens"] or 0)),
        "plugins_already_off": [p["id"] for p in here if not p.get("enabled")],
        "skills": skills,
        "mcp_servers": servers,
        "denied_mcp_servers": [d for s in settings for d in s.get("deniedMcpServers") or []],
        "claude_ai_connectors_off": any(s.get("disableClaudeAiConnectors") for s in settings),
    }, indent=1))


if __name__ == "__main__":
    main()
