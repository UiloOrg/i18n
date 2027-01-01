import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { checkDir, findLocaleDirs, flatten } from '../src/keys.mjs';

const cli = join(import.meta.dirname, '..', 'src', 'cli.mjs');

async function withTemp(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'uilo-i18n-'));
  try {
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function writeLocale(root, locale, data) {
  const dir = join(root, 'src', 'locales');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${locale}.json`), `${JSON.stringify(data, null, 2)}\n`);
}

describe('i18n keys helpers', () => {
  it('flatten 展开嵌套 key', () => {
    const keys = flatten({ app: { title: 'Uilo', menu: { home: 'Home' } } });
    expect([...keys.keys()]).toEqual(['app.title', 'app.menu.home']);
  });

  it('findLocaleDirs 只收集 src/locales', async () => {
    await withTemp(async (dir) => {
      await writeLocale(dir, 'zh-CN', { a: 'A' });
      await mkdir(join(dir, 'other', 'locales'), { recursive: true });
      await mkdir(join(dir, 'empty', 'src', 'locales'), { recursive: true });
      expect(await findLocaleDirs(dir)).toEqual([join(dir, 'src', 'locales')]);
    });
  });

  it('checkDir 通过一致的 key 集合', async () => {
    await withTemp(async (dir) => {
      await writeLocale(dir, 'zh-CN', { app: { title: 'Uilo' } });
      await writeLocale(dir, 'en-US', { app: { title: 'Uilo' } });
      const result = await checkDir(join(dir, 'src', 'locales'));
      expect(result.errors).toEqual([]);
    });
  });

  it('checkDir 报告缺失、多余与空值', async () => {
    await withTemp(async (dir) => {
      await writeLocale(dir, 'zh-CN', { app: { title: 'Uilo', desc: '' } });
      await writeLocale(dir, 'en-US', { app: { title: 'Uilo', extra: 'x' } });
      const result = await checkDir(join(dir, 'src', 'locales'));
      const errors = result.errors.join('\n');
      expect(errors).toContain('缺少 app.desc');
      expect(errors).toContain('多余 app.extra');
      expect(errors).toContain('空值 app.desc');
    });
  });

  it('checkDir 要求源语言文件', async () => {
    await withTemp(async (dir) => {
      await writeLocale(dir, 'en-US', { app: { title: 'Uilo' } });
      const result = await checkDir(join(dir, 'src', 'locales'));
      expect(result.errors[0].includes('缺少源语言')).toBe(true);
    });
  });

  it('CLI check-keys --root 校验通过', async () => {
    await withTemp(async (dir) => {
      await writeLocale(dir, 'zh-CN', { app: { title: 'Uilo' } });
      await writeLocale(dir, 'en-US', { app: { title: 'Uilo' } });
      const output = execFileSync(
        process.execPath,
        [cli, 'check-keys', '--root', dir, '--lang', 'zh-CN'],
        { encoding: 'utf8' },
      );
      expect(output).toContain('key 检查：通过');
    });
  });

  it('CLI check-keys 缺 key 时失败', async () => {
    await withTemp(async (dir) => {
      await writeLocale(dir, 'zh-CN', { app: { title: 'Uilo' } });
      await writeLocale(dir, 'en-US', { app: {} });
      let failed = false;
      try {
        execFileSync(process.execPath, [cli, 'check-keys', '--root', dir, '--lang', 'zh-CN'], {
          encoding: 'utf8',
        });
      } catch {
        failed = true;
      }
      expect(failed).toBe(true);
    });
  });
});
