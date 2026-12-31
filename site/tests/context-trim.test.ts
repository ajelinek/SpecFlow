import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';

const SKILL = resolve(process.cwd(), '..', 'skills/context-trim');

it('counts real skill and connector use, once per call', () => {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'context-trim-')));
  try {
    const root = join(tmp, 'project');
    const config = join(tmp, 'config');
    const bin = join(tmp, 'bin');
    const sessions = join(config, 'projects', root.replace(/[^A-Za-z0-9]/g, '-'));
    for (const dir of [join(root, '.claude'), bin, sessions, join(config, 'skills/used'), join(config, 'skills/idle')]) {
      mkdirSync(dir, { recursive: true });
    }
    for (const name of ['used', 'idle']) {
      writeFileSync(join(config, 'skills', name, 'SKILL.md'), `---\nname: ${name}\n---\nBody`);
    }
    writeFileSync(join(root, '.claude/settings.local.json'), '{"skillOverrides":{"idle":"off"}}');
    writeFileSync(join(bin, 'claude'), `#!/bin/sh
case "$*" in
  "plugin list --json") echo '[{"id":"demo@m","enabled":true},{"id":"gone@m","enabled":false}]';;
  "plugin details demo@m") printf '  Hooks (2)\\n  Always-on:   ~1,234 tok\\n';;
  "mcp list") echo 'claude.ai Slack: https://example.com/mcp - Connected';;
esac
`, { mode: 0o755 });
    const call = (id: string, name: string, input = {}) => JSON.stringify({
      type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] },
    });
    writeFileSync(join(sessions, 'a.jsonl'), [
      call('1', 'Skill', { skill: 'used' }),
      call('1', 'Skill', { skill: 'used' }),
      call('2', 'Skill', { skill: 'demo:thing' }),
      call('3', 'mcp__claude_ai_Slack__send'),
      JSON.stringify({ type: 'user', uuid: 'u', message: { content: '<command-name>/used</command-name>' } }),
      JSON.stringify({ type: 'user', uuid: 'v', message: { content: 'the idle skill and mcp__claude_ai_Slack__send' } }),
    ].join('\n'));

    const out = JSON.parse(execFileSync('python3', [join(SKILL, 'scripts/inventory.py'), root], {
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_CONFIG_DIR: config, PATH: `${bin}:${process.env.PATH}` },
    }));
    expect(out.plugins).toMatchObject([{ id: 'demo@m', always_on_tokens: 1234, hooks: 2, skill_uses: 1 }]);
    expect(out.plugins_already_off).toEqual(['gone@m']);
    expect(out.skills).toMatchObject([
      { name: 'idle', state: 'off', uses: 0 },
      { name: 'used', state: 'on', uses: 2 },
    ]);
    expect(out.mcp_servers).toMatchObject([{ name: 'claude.ai Slack', uses: 1 }]);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

it('stays project-scoped and asks before turning anything off', () => {
  const skill = readFileSync(join(SKILL, 'SKILL.md'), 'utf8');
  expect(skill).toMatch(/Never edit user-level settings/);
  expect(skill).toMatch(/--scope local/);
  expect(skill).toMatch(/get one yes for the final list/);
  expect(skill).toMatch(/Always keep: `specflow` itself/);
});
