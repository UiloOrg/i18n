import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const cli = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'cli.mjs');

const setup = async () => {
  const root = await mkdtemp(join(tmpdir(), 'uilo-i18n-'));
  const locales = join(root, 'locales');
  await writeFile(
    join(root, 'zh-CN.json'),
    JSON.stringify({
      launcher: {
        title: '应用中心',
        market: { installed: '已安装 {version}' },
      },
    }),
  );
  await writeFile(
    join(root, 'en-US.json'),
    JSON.stringify({
      launcher: {
        title: 'App Center',
        market: { installed: 'Installed {version}' },
      },
    }),
  );
  return { root, locales };
};

describe('uilo-i18n cli', () => {
  it('生成带 JSDoc 与函数叶子的类型', async () => {
    const root = await mkdtemp(join(tmpdir(), 'uilo-i18n-'));
    const locales = join(root, 'locales');
    await import('node:fs/promises').then(({ mkdir }) => mkdir(locales, { recursive: true }));
    const { root: fixtureRoot } = await setup();
    const out = join(root, 'messages.d.ts');
    execFileSync(process.execPath, [
      cli,
      'generate',
      '--source',
      join(fixtureRoot, 'zh-CN.json'),
      '--out',
      out,
    ]);
    const content = await readFile(out, 'utf8');
    expect(content).toContain('应用中心');
    expect(content).toContain('installed: (params: { version: string }) => string');
    await rm(root, { recursive: true, force: true });
    await rm(fixtureRoot, { recursive: true, force: true });
  });

  it('缺 key 时 check 失败', async () => {
    const fixture = await setup();
    await writeFile(
      join(fixture.root, 'en-US.json'),
      JSON.stringify({ launcher: { title: 'App Center' } }),
    );
    expect(() =>
      execFileSync(process.execPath, [
        cli,
        'check',
        '--source',
        join(fixture.root, 'zh-CN.json'),
        '--locales',
        dirname(join(fixture.root, 'zh-CN.json')),
      ]),
    ).toThrow();
    await rm(fixture.root, { recursive: true, force: true });
  });
});
