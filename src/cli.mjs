#!/usr/bin/env node
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';

import { parse, TYPE } from '@formatjs/icu-messageformat-parser';
import { Command } from 'commander';

import { checkDir, findLocaleDirs, SOURCE_LOCALE } from './keys.mjs';

const MESSAGES = {
  'en-US': {
    description: 'Uilo locale message generator and checker',
    generateDesc: 'Generate TypeScript message types',
    checkDesc: 'Check locale files for missing keys and parameter mismatches',
    checkKeysDesc: 'Check locale keys across src/locales directories',
    source: 'Source locale file (zh-CN.json)',
    locales: 'Directory containing locale files',
    out: 'Output TypeScript file',
    lang: 'Output language',
    root: 'Root directory to scan (default: current directory)',
    generated: 'Generated {path}',
    checkPassed: 'Locale check passed',
    checkFailed: 'Locale check failed: {count} issues',
    checkKeysRoot: 'Root: {root}',
    checkKeysSkipped: 'No src/locales found, skipped (source locale {source})',
    checkKeysDirPassed: '{dir}: passed ({locales})',
    checkKeysDirFailed: '{dir}: failed ({locales})',
    checkKeysSummary: 'Directories: {dirs}, locale files: {files}',
    checkKeysPassed: 'Key check passed',
    checkKeysFailed: 'Key check failed: {count} directories with issues',
    usage:
      'Usage: uilo-i18n <generate|check|check-keys> [root] --source <zh-CN.json> [--locales <dir>] [--out <messages.d.ts>] [--root <dir>] [--lang <locale>]',
  },
  'zh-CN': {
    description: 'Uilo 语言包文案生成与校验',
    generateDesc: '生成 TypeScript 文案类型',
    checkDesc: '校验语言包缺失 key 与参数不一致',
    checkKeysDesc: '校验 src/locales 目录下的语言包 key',
    source: '源语言文件（zh-CN.json）',
    locales: '语言包目录',
    out: '输出的 TypeScript 文件',
    lang: '输出语言',
    root: '待扫描的根目录（默认当前目录）',
    generated: '生成 {path}',
    checkPassed: '语言包校验：通过',
    checkFailed: '语言包校验失败：{count} 项',
    checkKeysRoot: '根目录：{root}',
    checkKeysSkipped: '未发现 src/locales，跳过（源语言 {source}）',
    checkKeysDirPassed: '{dir}：通过（{locales}）',
    checkKeysDirFailed: '{dir}：失败（{locales}）',
    checkKeysSummary: '目录：{dirs}，locale 文件：{files}',
    checkKeysPassed: 'key 检查：通过',
    checkKeysFailed: 'key 检查失败：{count} 个目录存在问题',
    usage:
      '用法：uilo-i18n <generate|check|check-keys> [root] --source <zh-CN.json> [--locales <dir>] [--out <messages.d.ts>] [--root <dir>] [--lang <locale>]',
  },
};

const AVAILABLE = ['en-US', 'zh-CN'];

const normalizeLocale = (raw = '') =>
  raw.trim().split('.')[0]?.split('@')[0]?.replace('_', '-') ?? '';

const resolveLocale = (explicit, env) => {
  if (explicit) {
    const locale = normalizeLocale(explicit);
    if (!AVAILABLE.includes(locale)) {
      throw new Error(`Unsupported locale: ${explicit}. Available: ${AVAILABLE.join(', ')}`);
    }
    return locale;
  }
  for (const candidate of [env.UILO_LANG, env.LC_ALL, env.LANG]) {
    const locale = normalizeLocale(candidate);
    if (locale && AVAILABLE.includes(locale)) return locale;
  }
  return 'en-US';
};

const formatText = (template, params = {}) =>
  template.replace(/\{(\w+)\}/g, (match, key) =>
    params[key] === undefined ? match : String(params[key]),
  );

const translator = (locale) => (key, params) =>
  formatText(MESSAGES[locale]?.[key] ?? MESSAGES['en-US'][key] ?? key, params);

const leafPaths = (tree, prefix = []) => {
  const leaves = [];
  for (const [key, value] of Object.entries(tree ?? {})) {
    const next = [...prefix, key];
    if (value !== null && typeof value === 'object') leaves.push(...leafPaths(value, next));
    else leaves.push({ path: next.join('.'), value: String(value ?? '') });
  }
  return leaves;
};

const visitElement = (element, params, visit) => {
  if (element.type === TYPE.argument) params.set(element.value, 'string');
  else if (element.type === TYPE.number) params.set(element.value, 'number');
  else if (element.type === TYPE.date || element.type === TYPE.time) {
    params.set(element.value, 'Date | number');
  } else if (element.type === TYPE.plural || element.type === TYPE.select) {
    params.set(element.value, element.type === TYPE.plural ? 'number' : 'string');
    for (const option of Object.values(element.options)) visit(option.value);
  }
};

const paramTypes = (template) => {
  const params = new Map();
  const visit = (elements) => {
    for (const element of elements) visitElement(element, params, visit);
  };
  visit(parse(template, { ignoreTag: true }));
  return Object.fromEntries([...params].sort(([a], [b]) => a.localeCompare(b)));
};

const signature = (template) => {
  const params = paramTypes(template);
  if (Object.keys(params).length === 0) return 'string';
  const fields = Object.entries(params)
    .map(([name, type]) => `${name}: ${type}`)
    .join('; ');
  return `(params: { ${fields} }) => string`;
};

const renderKey = (key) => (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : JSON.stringify(key));

const renderType = (tree, indent = '  ') => {
  const lines = [];
  for (const [key, value] of Object.entries(tree ?? {})) {
    if (value !== null && typeof value === 'object') {
      lines.push(`${indent}${renderKey(key)}: {`, renderType(value, `${indent}  `), `${indent}};`);
      continue;
    }
    const text = String(value ?? '');
    lines.push(
      `${indent}/** ${text.replaceAll('*/', '*\\/')} */`,
      `${indent}${renderKey(key)}: ${signature(text)};`,
    );
  }
  return lines.join('\n');
};

const compareLeaves = (locale, sourceLeaves, tree, report) => {
  const leaves = new Map(leafPaths(tree).map((leaf) => [leaf.path, leaf.value]));
  const sourcePaths = new Set(sourceLeaves.map((leaf) => leaf.path));
  for (const leaf of sourceLeaves) {
    if (!leaves.has(leaf.path)) {
      report.missing.push(`${locale}:${leaf.path}`);
      continue;
    }
    const expected = JSON.stringify(paramTypes(leaf.value));
    const actual = JSON.stringify(paramTypes(leaves.get(leaf.path)));
    if (expected !== actual) report.params.push(`${locale}:${leaf.path}`);
  }
  for (const path of leaves.keys()) {
    if (!sourcePaths.has(path)) report.extra.push(`${locale}:${path}`);
  }
};

const checkLocales = async (args, sourceLeaves) => {
  const report = { missing: [], extra: [], params: [] };
  const files = (await readdir(args.locales)).filter(
    (name) => name.endsWith('.json') && name !== basename(args.source),
  );
  for (const file of files) {
    const tree = JSON.parse(await readFile(join(args.locales, file), 'utf8'));
    compareLeaves(file.replace(/\.json$/, ''), sourceLeaves, tree, report);
  }
  return report;
};

const writeTypes = async (out, source, t) => {
  const content = `// 由 uilo-i18n generate 生成，禁止手改。\nexport interface Messages {\n${renderType(source)}\n}\n`;
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, content);
  console.info(t('generated', { path: out }));
};

const failIfProblems = (report, t) => {
  const problems = report.missing.length + report.extra.length + report.params.length;
  if (!problems) {
    console.info(t('checkPassed'));
    return;
  }
  console.error(JSON.stringify(report, null, 2));
  console.error(t('checkFailed', { count: problems }));
  process.exit(1);
};

const readLang = (argv) => {
  const index = argv.indexOf('--lang');
  if (index >= 0) return argv[index + 1] ?? '';
  const inline = argv.find((item) => item.startsWith('--lang='));
  return inline ? inline.slice('--lang='.length) : '';
};

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const argv = process.argv.slice(2);
const locale = resolveLocale(readLang(argv), process.env);
const t = translator(locale);
const program = new Command();

program
  .name('uilo-i18n')
  .description(t('description'))
  .version(pkg.version)
  .option('-s, --source <file>', t('source'))
  .option('-d, --locales <dir>', t('locales'))
  .option('-o, --out <file>', t('out'))
  .option('-l, --lang <locale>', t('lang'))
  .option('-r, --root <dir>', t('root'));

const withGlobals = (options) => ({ ...program.opts(), ...options });

const runCommand = async (command, options) => {
  if (!options.source) {
    console.error(t('usage'));
    process.exit(1);
  }
  const source = JSON.parse(await readFile(options.source, 'utf8'));
  const sourceLeaves = leafPaths(source);
  const report = options.locales
    ? await checkLocales(options, sourceLeaves)
    : { missing: [], extra: [], params: [] };
  if (command === 'generate' && options.out) await writeTypes(options.out, source, t);
  failIfProblems(report, t);
};

const runCheckKeys = async (rootArg, options) => {
  const root = resolve(options.root || rootArg || process.cwd());
  console.info(t('checkKeysRoot', { root }));
  const dirs = await findLocaleDirs(root);
  if (dirs.length === 0) {
    console.info(t('checkKeysSkipped', { source: SOURCE_LOCALE }));
    return;
  }
  const results = [];
  for (const dir of dirs) results.push(await checkDir(dir));
  const failures = results.filter((item) => item.errors.length > 0);
  let localeCount = 0;
  for (const result of results) {
    localeCount += result.locales.length;
    const passed = result.errors.length === 0;
    console.info(
      t(passed ? 'checkKeysDirPassed' : 'checkKeysDirFailed', {
        dir: result.dir,
        locales: result.locales.join(', '),
      }),
    );
    for (const error of result.errors) console.error(`  - ${error}`);
  }
  console.info(t('checkKeysSummary', { dirs: dirs.length, files: localeCount }));
  if (failures.length === 0) {
    console.info(t('checkKeysPassed'));
    return;
  }
  console.error(t('checkKeysFailed', { count: failures.length }));
  process.exit(1);
};

program
  .command('generate')
  .alias('g')
  .description(t('generateDesc'))
  .action(async (options) => {
    await runCommand('generate', withGlobals(options));
  });

program
  .command('check')
  .alias('c')
  .description(t('checkDesc'))
  .action(async (options) => {
    await runCommand('check', withGlobals(options));
  });

program
  .command('check-keys')
  .alias('keys')
  .argument('[root]', t('root'))
  .description(t('checkKeysDesc'))
  .action(async (rootArg, options) => {
    await runCheckKeys(rootArg, withGlobals(options));
  });

program.action(() => {
  console.error(t('usage'));
  process.exit(1);
});

await program.parseAsync();
