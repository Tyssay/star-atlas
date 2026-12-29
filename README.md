# 星谱 StarAtlas

**星谱（StarAtlas）供应商名录管理系统**是一个面向企业内部使用的供应商主数据与五星评级系统。

“星”代表 1～5 星供应商评级，“谱”代表统一、可查询、可追溯的供应商标谱。系统只设置管理员和普通用户两种角色：管理员负责全部数据维护，普通用户只读查询。

## 交付物

| 文件 | 说明 |
|---|---|
| `docs/01-系统设计文档.md` | 产品范围、权限、架构、页面、数据模型、接口、安全和验收基线 |
| `docs/02-实施与验收文档.md` | 开发步骤、环境、里程碑、测试方案和逐项验收标准 |
| `database/schema.sql` | PostgreSQL 16 可执行表结构、约束、索引和触发器 |
| `database/seed_mock_100.sql` | 100 家供应商及联系人、地址、分类关系、资质数据的初始化 SQL |
| `fixtures/mock-data/suppliers_100.csv` | 适合 Excel 查看和导入测试的 100 家供应商平面数据 |
| `fixtures/mock-data/suppliers_100.json` | 适合前端联调的结构化 Mock 数据 |
| `fixtures/mock-data/mock_summary.md` | Mock 数据分布摘要 |
| `fixtures/mock-data/mock_summary.json` | Mock 数据分布机器可读版本 |

## 首批 Mock 数据基线

参考日期为 `2026-12-29`，所有企业名称、信用代码、证书编号、电话和邮箱均为虚构测试数据。

| 指标 | 数量 |
|---|---:|
| 供应商 | 100 |
| 联系人 | 100 |
| 地址 | 100 |
| 资质记录 | 150 |
| 评级历史记录 | 73 |
| 分类 | 12 |
| 分类关系 | 150 |
| 已评级供应商 | 73 |
| 未评级供应商 | 27 |
| 已评级供应商平均星级 | 3.82 |

合作状态：正常合作 82、暂停合作 8、已停用 7、黑名单 3。

星级分布：5 星 22、4 星 28、3 星 14、2 星 6、1 星 3、未评级 27。

## 本地启动

环境要求：Node.js 22、pnpm 10、Docker Desktop。

```powershell
pnpm install
docker compose up -d postgres minio

$env:DATABASE_URL="postgresql://star_atlas:star_atlas_dev@localhost:25432/star_atlas"
$env:AUTH_SECRET="star-atlas-local-development-secret-change-in-production"
$env:APP_URL="http://localhost:3000"
$env:STORAGE_ENDPOINT="http://localhost:19000"

pnpm exec prisma migrate deploy
pnpm db:seed:mock

$env:ADMIN_USERNAME="admin"
$env:ADMIN_PASSWORD="ChangeMe123!"
$env:ADMIN_DISPLAY_NAME="系统管理员"
pnpm db:seed:admin

pnpm build
pnpm start
```

启动后访问 `http://localhost:3000`。管理员用户名为 `admin`，密码由 `ADMIN_PASSWORD` 指定。

## 数据库快速验证

本地 Docker Compose 使用非默认端口，避免与本机已有基础设施冲突：

| 服务 | 端口 |
|---|---:|
| PostgreSQL | `25432` |
| MinIO API | `19000` |
| MinIO 控制台 | `19001` |

在 PostgreSQL 16 测试库中依次执行：

```sql
\i database/schema.sql
\i database/seed_mock_100.sql
```

验证语句：

```sql
SELECT COUNT(*) AS suppliers FROM suppliers;
SELECT status, COUNT(*) FROM suppliers GROUP BY status ORDER BY status;
SELECT current_rating, COUNT(*) FROM suppliers GROUP BY current_rating ORDER BY current_rating DESC;
SELECT COUNT(*) AS contacts FROM supplier_contacts;
SELECT COUNT(*) AS qualifications FROM supplier_qualifications;
```

预期供应商总数为 `100`，联系人 `100`，资质 `150`，分类关系 `150`。完整预期结果见实施文档中的“Mock 数据验收”章节。

`seed_mock_100.sql` 会额外写入一个禁用状态的 `mock_admin` 用户，仅作为 Mock 评级记录的 `rated_by` 关联对象，不允许登录。正式环境请使用初始化命令创建真实管理员。

## 当前状态

- 系统设计：已完成。
- 数据库结构：已提供可执行 SQL。
- 首批 Mock 数据：已生成 100 家供应商及关联数据。
- 前端与后端应用：已按实施文档实现，包含认证、供应商、联系人、地址、资质、评级、分类、用户、导入导出、附件、审计和工作台。
- 自动化验证：TypeScript、ESLint、单元测试和生产构建已通过。
