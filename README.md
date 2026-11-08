# @uilo/i18n

Uilo 运行时多语言：对象访问、ICU 格式化、类型生成与服务端支持。

## 安装

```bash
pnpm add @uilo/i18n
```

## 应用使用

```ts
import { createVueI18n } from '@uilo/i18n/vue';
import zhCN from './locales/zh-CN.json';
import enUS from './locales/en-US.json';
import type { Messages } from './generated/messages';

export const { i18n, locale, setLocale } = createVueI18n<Messages>({
  messages: { 'zh-CN': zhCN, 'en-US': enUS },
  locale: 'zh-CN',
  fallbackLocale: 'zh-CN',
});
```

```vue
<h2>{{ i18n.launcher.auth.title }}</h2>
<p>{{ i18n.launcher.market.installed({ version: app.version }) }}</p>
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
```

- `zh-CN.json` 是唯一源；其他语言按同一套英文 key 映射。
- 生成 `messages.d.ts`，带中文 JSDoc；含 ICU 参数的叶子生成函数类型。
- `check` 校验缺 key、多余 key、参数名与类型；CI 失败阻断。
