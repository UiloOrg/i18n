# @uilo/i18n

Server-side i18n: message formatting plus `uilo-i18n` generation and checks. **Frontend runtimes use `@uilo/kit-i18n`.**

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

## Messages and types

```bash
uilo-i18n generate --source locales/zh-CN.json --locales locales --out src/generated/messages.d.ts
uilo-i18n check --source locales/zh-CN.json --locales locales
```

- `zh-CN.json` is the single source; other locales map the same English keys.
- Generates `messages.d.ts` with Chinese JSDoc; ICU leaves become function types.
- `check` validates missing/extra keys and parameter names/types; CI fails on mismatch.
- Frontend apps (Launcher, Admin, subapps) use `@uilo/kit-i18n` instead of this package.
