服务端多语言：语言包格式化、`uilo-i18n` 生成与校验。前端运行时使用 `@uilo/kit-i18n`。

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
```

- `zh-CN.json` 是唯一源；其他语言按同一套 key 映射。
- `check` 校验缺 key、多余 key、参数名与类型，CI 失败阻断。
- 前端应用改用 `@uilo/kit-i18n`，不要引入本包。
