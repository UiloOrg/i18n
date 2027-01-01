Server-side i18n: message formatting, `uilo-i18n` generation and validation. Frontend runtimes use `@uilo/kit-i18n` instead.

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
