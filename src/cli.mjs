#!/usr/bin/env node
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

import { parse, TYPE } from '@formatjs/icu-messageformat-parser';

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

const parseArgs = (argv) => {
  const args = { command: argv[0], locales: undefined, source: undefined, out: undefined };
  for (let index = 1; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === '--source') args.source = argv[index + 1];
    if (flag === '--out') args.out = argv[index + 1];
    if (flag === '--locales') args.locales = argv[index + 1];
  }
  return args;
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

const writeTypes = async (out, source) => {
  const content = `// 由 uilo-i18n generate 生成，禁止手改。\nexport interface Messages {\n${renderType(source)}\n}\n`;
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, content);
  console.info(`生成 ${out}`);
};

const usage = () => {
  console.error(
    '用法：uilo-i18n <generate|check> --source <zh-CN.json> [--locales <dir>] [--out <messages.d.ts>]',
  );
  process.exit(1);
};

const failIfProblems = (report) => {
  const problems = report.missing.length + report.extra.length + report.params.length;
  if (!problems) {
    console.info('语言包校验：通过');
    return;
  }
  console.error(JSON.stringify(report, null, 2));
  console.error(`语言包校验失败：${problems} 项`);
  process.exit(1);
};

const run = async () => {
  const args = parseArgs(process.argv.slice(2));
  if (!args.source || !['generate', 'check'].includes(args.command)) usage();
  const source = JSON.parse(await readFile(args.source, 'utf8'));
  const sourceLeaves = leafPaths(source);
  const report = args.locales
    ? await checkLocales(args, sourceLeaves)
    : { missing: [], extra: [], params: [] };
  if (args.command === 'generate' && args.out) await writeTypes(args.out, source);
  failIfProblems(report);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
