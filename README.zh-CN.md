# @uilo/i18n

[English](https://github.com/UiloOrg/i18n/blob/main/README.md) | 简体中文

服务端多语言：语言包格式化、`uilo-i18n` 生成与校验。前端运行时使用 `@uilo/kit-i18n`。

- 分类：平台能力
- 仓库：[UiloOrg/i18n](https://github.com/UiloOrg/i18n)
- 文档：[uiloorg.github.io/platform/zh-CN/packages/i18n](https://uiloorg.github.io/platform/zh-CN/packages/i18n)

## 安装

```bash
pnpm add @uilo/i18n
```

## 服务端使用

```ts
import { createServerI18n } from '@uilo/i18n/server';

const i18n = createServerI18n({ messages, locale: 'zh-CN', fallbackLocale: 'zh-CN' });
i18n.format('errors.auth.invalidCredentials');
```

## 语言包与类型

```bash
uilo-i18n generate --source locales/zh-CN.json --locales locales --out src/generated/messages.d.ts
uilo-i18n check --source locales/zh-CN.json --locales locales
uilo-i18n check-keys [root]
```

- `zh-CN.json` 是唯一源；其他语言按同一套 key 映射。
- `check` 校验缺 key、多余 key、参数名与类型，CI 失败阻断。
- `check-keys` 递归扫描 root 下所有 `src/locales` 目录，校验缺失 key、多余 key 与空值；未发现目录时跳过。
- 前端应用改用 `@uilo/kit-i18n`，不要引入本包。

## 命令

### `uilo-i18n`

Uilo 语言包文案生成与校验

**用法**：`uilo-i18n [options]`

| 选项            | 类型   | 默认值 | 说明                           |
| --------------- | ------ | ------ | ------------------------------ |
| `-s, --source`  | string | —      | 源语言文件（zh-CN.json）       |
| `-d, --locales` | string | —      | 语言包目录                     |
| `-o, --out`     | string | —      | 输出的 TypeScript 文件         |
| `-l, --lang`    | string | —      | 输出语言                       |
| `-r, --root`    | string | —      | 待扫描的根目录（默认当前目录） |

### `generate`

生成 TypeScript 文案类型

**用法**：`uilo-i18n generate`

**简称**：`g`

### `check`

校验语言包缺失 key 与参数不一致

**用法**：`uilo-i18n check`

**简称**：`c`

### `check-keys`

校验 src/locales 目录下的语言包 key

**用法**：`uilo-i18n check-keys [root]`

**简称**：`keys`

| 参数   | 必填 | 说明                           |
| ------ | ---- | ------------------------------ |
| `root` | 可选 | 待扫描的根目录（默认当前目录） |

## API

### 函数

#### `hasIcuParams`

```ts
hasIcuParams(template: string): boolean
```

| 参数       | 类型     | 默认值 | 说明 |
| ---------- | -------- | ------ | ---- |
| `template` | `string` | —      | —    |

**返回值**：`boolean`

#### `getByPath`

```ts
getByPath(tree: MessageTree | undefined, path: readonly string[]): unknown
```

| 参数   | 类型                       | 默认值 | 说明 |
| ------ | -------------------------- | ------ | ---- |
| `tree` | `MessageTree \| undefined` | —      | —    |
| `path` | `readonly string[]`        | —      | —    |

**返回值**：`unknown`

#### `formatTemplate`

```ts
formatTemplate(template: string, params?: MessageParams, locale?: string): string
```

| 参数       | 类型            | 默认值    | 说明 |
| ---------- | --------------- | --------- | ---- |
| `template` | `string`        | —         | —    |
| `params?`  | `MessageParams` | `{}`      | —    |
| `locale?`  | `string`        | `'zh-CN'` | —    |

**返回值**：`string`

#### `createI18nCore`

```ts
createI18nCore<M extends object = Record<string, unknown>>(options: I18nOptions<M>): I18nCore<M>
```

| 参数      | 类型             | 默认值 | 说明 |
| --------- | ---------------- | ------ | ---- |
| `options` | `I18nOptions<M>` | —      | —    |

**返回值**：`I18nCore<M>`

#### `createServerI18n`

```ts
createServerI18n<M extends object = Record<string, unknown>>(options: I18nOptions<M>)
```

| 参数      | 类型             | 默认值 | 说明 |
| --------- | ---------------- | ------ | ---- |
| `options` | `I18nOptions<M>` | —      | —    |

**返回值**：`void`

### 类型定义

#### `Locale`

```ts
string;
```

#### `MessageValue`

```ts
string;
```

#### `MessageTree`

#### `MessageParams`

```ts
Record<string, string | number | boolean | Date | undefined>;
```

#### `I18nOptions`

| 字段              | 类型                             | 默认值 | 说明 |
| ----------------- | -------------------------------- | ------ | ---- |
| `messages`        | `Record<Locale, MessageTree>`    | `—`    | —    |
| `locale`          | `Locale`                         | `—`    | —    |
| `fallbackLocale?` | `Locale`                         | `—`    | —    |
| `loader?`         | `(locale: Locale) => Promise<M>` | `—`    | —    |

#### `I18nCore`

| 字段             | 类型            | 默认值 | 说明 |
| ---------------- | --------------- | ------ | ---- |
| `locale`         | `Locale`        | `—`    | —    |
| `setLocale`      | `void`          | `—`    | —    |
| `format`         | `string`        | `—`    | —    |
| `formatTemplate` | `string`        | `—`    | —    |
| `loadLocale`     | `Promise<void>` | `—`    | —    |
| `getMessages`    | `M`             | `—`    | —    |

#### `ClientType`

```ts
'launcher' | 'app' | 'web' | 'cli' | 'server';
```
