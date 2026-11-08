# @uilo/i18n — 子项目规则

> 共用规则与加载顺序：`docs/agents/AGENTS.md`；独立规则：`docs/agents.local/`。
> 本文件只写差异与强制项，不复制通用规则。

## 差异

- 定位：运行时多语言（对象访问、ICU）、类型/语言包生成、服务端格式化。
- 命令：`pnpm install`、`pnpm build`、`pnpm typecheck`、`pnpm test`、`pnpm lint`

## 强制读取

- `docs/agents/core/架构与仓库.md`
- `docs/agents/frontend/国际化.md`
- `docs/agents/core/代码规范.md`
- `docs/agents/testing/测试框架.md`

## 强制红线

- 不依赖 Vue 的核心逻辑放在 `index` / `server`，`vue` 子路径才允许引入 Vue。
- 语言包格式变更必须同步 CLI、生成器测试与应用迁移说明。
- 不把中文作为 key；不提供 `t('key')` 运行时。
