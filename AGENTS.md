# StarAtlas 编码规范

本文件约束在本仓库内工作的所有 AI 智能体与开发者，适用范围为整个仓库。

## 项目速览

- 技术栈：Next.js 15（App Router）、React 19、TypeScript、Tailwind CSS 3、Prisma、PostgreSQL。
- 包管理器：pnpm（不要使用 npm 或 yarn）。
- 测试：Vitest 单元测试、Playwright 端到端测试。
- 常用命令：优先在仓库根目录使用 `make`（`make help` 查看全部命令），如 `make dev`、`make build`、`make start`、`make check`、`make infra-up`；命令定义在 `scripts/Makefile`，底层仍由 `pnpm` 执行。
- 开始修改前先阅读 `docs/01-系统设计文档.md`、`docs/02-实施与验收文档.md` 以及目标目录的现有代码。

## 通用原则

- 以最小改动修复根因，不做与任务无关的重构或格式化。
- 遵循目标文件及周边代码的现有风格，包括命名、目录结构、错误处理方式。
- 不引入新的依赖，除非任务明确需要且现有依赖无法满足。
- 不输出或提交任何密钥、口令、Token、`.env` 内容、日志文件与构建产物。
- 不添加版权或许可证头，不保留调试用的临时代码与 `console.log`。
- 不确定需求时先向用户确认，不要臆造业务规则。

## 目录分层

- `src/app/`：路由、页面、布局与 API Route，只做编排与展示，不塞入复杂业务逻辑。
- `src/modules/`：按领域划分的业务模块（供应商、审计、地址、分类、联系人、资质、评分、导入导出、文件、用户、认证），领域逻辑放在对应模块内。
- `src/shared/components/`：跨模块复用的 UI 组件与基础控件。
- `src/shared/lib/`：通用工具函数。
- `prisma/`：数据模型与迁移。
- `infra/`：部署文件（`Dockerfile`、`docker-compose.yml`）与本地环境配置（`infra/.env`、`infra/.env.example`）。
- `scripts/`：工具脚本目录。根目录 `Makefile` 加载 `scripts/Makefile` 作为统一命令定义；`scripts/config/` 负责本地配置初始化与校验；`scripts/database/` 存放数据库初始化 SQL 与种子、管理员脚本；`scripts/tooling/` 存放 Makefile 帮助等工具脚本。
- 新的通用 UI 能力优先沉淀到 `src/shared/components/`，不复制粘贴到各页面。

## TypeScript 与代码风格

- 保持 TypeScript 严格模式通过，禁止用 `any` 规避类型检查，禁止无必要的类型断言。
- 所有对外部输入（表单、请求参数、API 响应）用 `zod` schema 校验后再使用。
- 组件名用 PascalCase，函数与变量用 camelCase，模块级常量用 UPPER_SNAKE_CASE，文件名遵循目录内现有习惯。
- 不使用单字母变量名（循环索引等惯用场景除外），变量名要表达意图。
- 默认不写行内注释；仅在逻辑不直观时补充说明“为什么”的注释，不复述代码在做什么。
- 复用已有工具与组件，不重复实现日期格式化、分页、导出等逻辑。

## 前端与 UI 规范

- 视觉基调参考 board-ui：紧凑、克制的企业后台风格，高信息密度、细边框、小圆角、清晰层级；避免复古配色、过度圆角、大面积渐变和千篇一律的居中卡片。
- 列表、下拉框、上传、分页等一律使用 `src/shared/components/` 里的公共组件：
  - 列表使用 `data-table.tsx` 与 `pagination.tsx`、`page-size-select.tsx`，分页工具栏常驻列表底部并包含每页条数。
  - 下拉选择使用 `select.tsx`，禁止在业务页面直接写原生 `<select>`。
  - 文件上传使用 `file-upload.tsx`，表单控件使用 `form-controls.tsx`。
  - 外壳、顶栏、侧栏、账户菜单使用 `layout.tsx`、`topbar.tsx`、`user-menu.tsx`、`workspace-nav.tsx` 的既有结构。
- 列表数据超出视口时，由数据区域内部滚动，页面本身不整体滚动；顶栏与分页工具栏保持可见。
- 弹窗使用 `src/shared/components/dialog.tsx`，底栏默认右侧提供“取消”和“确认”按钮；表单通过 `onConfirm` 提交，提交中禁用底部操作并阻止关闭。
- 表格中的时间戳统一通过 `formatDateTime` 显示为 `YYYY-MM-DD HH:mm`，默认按北京时间（`Asia/Shanghai`）转换；数据库继续使用 `timestamptz` 存储，不在写入时格式化为字符串。纯日期字段使用 `formatDate` 输出 `YYYY-MM-DD`。
- 图标按钮保持紧凑尺寸（约 32px），不放大图标或按钮；按钮要有明确的中文文案或可访问名称。
- 页面文案使用中文，按钮文案要明确到动作与对象（如“导出 Excel”），避免含糊表达。
- 交互控件要可键盘操作并带可访问名称（`aria-label`、`title` 等），表单错误信息贴近字段展示。
- 布局需在 390px 移动端宽度下无横向溢出；新样式优先使用现有主题 token 与 Tailwind 类，不写死色值。

## 数据与接口规范

- 列表接口必须做服务端分页与筛选，禁止一次性读取全表数据后再在前端分页。
- 查询只选择需要的字段，避免大字段随列表返回；注意避免 N+1 查询。
- 高频查询条件（外键、排序字段等）应有合适的数据库索引。
- 写操作在服务端完成权限校验、输入校验与业务校验，不能只依赖前端校验。
- 不要把数据库错误、堆栈等内部信息直接返回给客户端。
- 导入导出等批量操作要限制批量大小并分页处理，避免一次性占用大量内存。

## 测试与验证

- 完成改动后至少运行 `pnpm typecheck` 与 `pnpm lint`；涉及构建配置、路由或公共组件时运行 `pnpm build`。
- 修复缺陷时优先补充能复现问题的测试；新增领域逻辑应补充对应单元测试。
- 运行 `pnpm build` 前先停止占用 3000 端口的本地服务，避免 Prisma 生成的 Windows DLL 被占用而失败。
- 不要为了让测试通过而修改与任务无关的测试或跳过断言；发现无关失败时在交付说明中如实指出。
- 交付前检查 `git diff --check` 与 `git status --short`，确保没有空白错误、临时文件或无关改动。

## Git 提交规范

- 未经用户明确要求，不要执行 `git commit`、`git push` 或创建、切换分支。
- 用户要求提交时，使用中文写好 commit message，遵循 Conventional Commits 格式：
  `type(scope): 中文摘要`
  例如：`fix(suppliers): 修复供应商列表打开缓慢的问题`、`docs: 添加 AI 编码规范`、`style(shell): 优化顶栏与侧栏视觉细节`。
- `type` 取值：`feat`（新功能）、`fix`（缺陷修复）、`refactor`（重构）、`style`（样式与视觉调整）、`docs`（文档）、`perf`（性能优化）、`test`（测试）、`chore`（构建与杂项）。
- 标题使用中文，简明描述改动，不超过 50 个字符，结尾不加句号；确有必要时可以附带英文标识符。
- 正文使用中文，说明改了什么、为什么改、影响范围与验证方式；破坏性变更需明确标注。
- 一次提交只做一件事，把无关改动拆成多个提交；不要把格式化无关文件、生成物或日志混入提交。
- 提交前确认暂存区内容就是本次要提交的改动，提交后检查 `git status` 与 `git log -1`。
