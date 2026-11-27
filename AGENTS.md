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

<!-- RULES-INDEX:BEGIN -->

## 规则索引（必读，常驻）

- 新会话：先 `uilo-rules validate`，再 `uilo-rules index --check`；索引不一致时 `uilo-rules index --write`，再按本区块读取。
- 路径：`docs/agents/<id>.md`（id 即相对路径）；结束前 `uilo-rules ensure`。
- 独立克隆：`git clone --recurse-submodules`；规则以本仓 `docs/agents/` 为准。

### 始终必读

- core/代码规范 — 在写代码、配置 lint 或提交前检查时使用。
- core/架构与仓库 — 在改包结构、子仓边界或规则挂载方式时使用。
- core/规则体系 — 在新会话开始、规则冲突或修改规则时使用。

### 按改动面必读（命中后再读）

- core/函数拆分规范 — 在拆分函数/组件或评审实现结构时使用。
- core/版本与兼容 — 在改 API 版本、弃用或兼容策略时使用。
- frontend/前端样式规范 — 在写前端样式、组件或 UI 状态时使用。
- frontend/国际化 — 在改文案、i18n key 或语言包时使用。
- frontend/层级与z-index — 在新增浮层、弹窗或调整层级时使用。
- frontend/组件文档与示例 — 在改组件文档、示例或多语言时使用。
- frontend/组件规范 — 在新增或修改组件 API 与行为时使用。
- frontend/页面拆分规范 — 在新增页面或拆分页面组件时使用。
- frontend/骨架屏构建 — 在做骨架屏或改生成 CLI 时使用。
- testing/发布前必测 — 在发布前或改发布门禁场景时使用。
- testing/测试框架 — 在新增测试、选框架或配置测试环境时使用。
- testing/测试环境与纪律 — 在运行测试、E2E 或处理测试现场时使用。

<!-- RULES-INDEX:END -->
