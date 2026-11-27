# @uilo/i18n — 子项目规则

> 共用规则与加载顺序：`docs/agents/AGENTS.md`；独立规则：`docs/agents.project/`。
> 本文件只写差异与强制项，不复制通用规则。

## 差异

- 定位：**服务端**多语言（格式化、语言包校验、`uilo-i18n` CLI）。
- 前端运行时（`core` / `vue` / 对象访问）已迁 `@uilo/kit-i18n`；本包复用其纯格式化核心，不再导出 `./vue`。
- 命令：`pnpm install`、`pnpm build`、`pnpm typecheck`、`pnpm test`、`pnpm lint`

## 强制读取

- `docs/agents/core/规则体系.md`（必读：规则分层、读取顺序、归属判定）
- `docs/agents/core/架构与仓库.md`
- `docs/agents/frontend/国际化.md`
- `docs/agents/core/代码规范.md`
- `docs/agents/testing/测试框架.md`

## 强制红线

- 不得重新引入 Vue 依赖或前端运行时实现；前端用法指向 `@uilo/kit-i18n`。
- 语言包格式变更必须同步 CLI、生成器测试与应用迁移说明。
- 不把中文作为 key；不提供 `t('key')` 运行时。
- 平台服务端只允许依赖 kit 的纯逻辑库（`@uilo/kit-i18n`），禁止依赖 UI 组件。
