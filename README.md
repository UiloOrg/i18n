# @uilo/i18n

English | [简体中文](https://github.com/UiloOrg/i18n/blob/main/README.zh-CN.md)

Server-side i18n: message formatting, `uilo-i18n` generation and validation. Frontend runtimes use `@uilo/kit-i18n` instead.

- Category: Platform
- Repository: [UiloOrg/i18n](https://github.com/UiloOrg/i18n)
- Documentation: [uiloorg.github.io/platform/packages/i18n](https://uiloorg.github.io/platform/packages/i18n)

## Install

```bash
pnpm add @uilo/i18n
```

## Server usage

```ts
import { createServerI18n } from '@uilo/i18n/server';

const i18n = createServerI18n({ messages, locale: 'zh-CN', fallbackLocale: 'zh-CN' });
i18n.format('errors.auth.invalidCredentials');
```

## Locales and types

```bash
uilo-i18n generate --source locales/zh-CN.json --locales locales --out src/generated/messages.d.ts
uilo-i18n check --source locales/zh-CN.json --locales locales
uilo-i18n check-keys [root]
```

- `zh-CN.json` is the single source; other locales map the same keys.
- `check` fails CI on missing or extra keys and parameter/type mismatches.
- `check-keys` recursively scans every `src/locales` directory under root for missing/extra keys and empty values; it skips when no directory is found.
- Frontend apps use `@uilo/kit-i18n` and must not import this package.

## Commands

### `uilo-i18n`

Uilo locale message generator and checker

**Usage**: `uilo-i18n [options]`

| Options         | Type   | Default | Description                                         |
| --------------- | ------ | ------- | --------------------------------------------------- |
| `-s, --source`  | string | —       | Source locale file (zh-CN.json)                     |
| `-d, --locales` | string | —       | Directory containing locale files                   |
| `-o, --out`     | string | —       | Output TypeScript file                              |
| `-l, --lang`    | string | —       | Output language                                     |
| `-r, --root`    | string | —       | Root directory to scan (default: current directory) |

### `generate`

Generate TypeScript message types

**Usage**: `uilo-i18n generate`

**Aliases**: `g`

### `check`

Check locale files for missing keys and parameter mismatches

**Usage**: `uilo-i18n check`

**Aliases**: `c`

### `check-keys`

Check locale keys across src/locales directories

**Usage**: `uilo-i18n check-keys [root]`

**Aliases**: `keys`

| Arguments | Required | Description                                         |
| --------- | -------- | --------------------------------------------------- |
| `root`    | Optional | Root directory to scan (default: current directory) |

## API

### Functions

#### `hasIcuParams`

```ts
hasIcuParams(template: string): boolean
```

| Parameter  | Type     | Default | Description |
| ---------- | -------- | ------- | ----------- |
| `template` | `string` | —       | —           |

**Returns**: `boolean`

#### `getByPath`

```ts
getByPath(tree: MessageTree | undefined, path: readonly string[]): unknown
```

| Parameter | Type                       | Default | Description |
| --------- | -------------------------- | ------- | ----------- |
| `tree`    | `MessageTree \| undefined` | —       | —           |
| `path`    | `readonly string[]`        | —       | —           |

**Returns**: `unknown`

#### `formatTemplate`

```ts
formatTemplate(template: string, params?: MessageParams, locale?: string): string
```

| Parameter  | Type            | Default   | Description |
| ---------- | --------------- | --------- | ----------- |
| `template` | `string`        | —         | —           |
| `params?`  | `MessageParams` | `{}`      | —           |
| `locale?`  | `string`        | `'zh-CN'` | —           |

**Returns**: `string`

#### `createI18nCore`

```ts
createI18nCore<M extends object = Record<string, unknown>>(options: I18nOptions<M>): I18nCore<M>
```

| Parameter | Type             | Default | Description |
| --------- | ---------------- | ------- | ----------- |
| `options` | `I18nOptions<M>` | —       | —           |

**Returns**: `I18nCore<M>`

#### `createServerI18n`

```ts
createServerI18n<M extends object = Record<string, unknown>>(options: I18nOptions<M>)
```

| Parameter | Type             | Default | Description |
| --------- | ---------------- | ------- | ----------- |
| `options` | `I18nOptions<M>` | —       | —           |

**Returns**: `void`

### Type definitions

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

| Field             | Type                             | Default | Description |
| ----------------- | -------------------------------- | ------- | ----------- |
| `messages`        | `Record<Locale, MessageTree>`    | `—`     | —           |
| `locale`          | `Locale`                         | `—`     | —           |
| `fallbackLocale?` | `Locale`                         | `—`     | —           |
| `loader?`         | `(locale: Locale) => Promise<M>` | `—`     | —           |

#### `I18nCore`

| Field            | Type            | Default | Description |
| ---------------- | --------------- | ------- | ----------- |
| `locale`         | `Locale`        | `—`     | —           |
| `setLocale`      | `void`          | `—`     | —           |
| `format`         | `string`        | `—`     | —           |
| `formatTemplate` | `string`        | `—`     | —           |
| `loadLocale`     | `Promise<void>` | `—`     | —           |
| `getMessages`    | `M`             | `—`     | —           |

#### `ClientType`

```ts
'launcher' | 'app' | 'web' | 'cli' | 'server';
```
