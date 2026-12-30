# 星谱 StarAtlas

**星谱（StarAtlas）供应商名录管理系统**是一个面向企业内部使用的供应商主数据与五星评级系统。

“星”代表 1～5 星供应商评级，“谱”代表统一、可查询、可追溯的供应商标谱。系统只设置管理员和普通用户两种角色：管理员负责全部数据维护，普通用户只读查询。

## 交付物

| 文件 | 说明 |
|---|---|
| `docs/01-系统设计文档.md` | 产品范围、权限、架构、页面、数据模型、接口、安全和验收基线 |
| `docs/02-实施与验收文档.md` | 开发步骤、环境、里程碑、测试方案和逐项验收标准 |
| `scripts/database/schema.sql` | PostgreSQL 16 可执行表结构、约束、索引和触发器 |
| `scripts/database/seed_mock_100.sql` | 100 家供应商及联系人、地址、分类关系、资质数据的初始化 SQL |
| `infra/` | Dockerfile、Docker Compose 与本地环境变量配置 |
| `Makefile` + `scripts/Makefile` | 根目录统一的开发、基础设施、数据库与质量检查命令入口 |
| `tests/fixtures/mock-data/suppliers_100.csv` | 适合 Excel 查看和导入测试的 100 家供应商平面数据 |
| `tests/fixtures/mock-data/suppliers_100.json` | 适合前端联调的结构化 Mock 数据 |
| `tests/fixtures/mock-data/mock_summary.md` | Mock 数据分布摘要 |
| `tests/fixtures/mock-data/mock_summary.json` | Mock 数据分布机器可读版本 |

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

环境要求：Node.js 22、pnpm 10、Docker Desktop、GNU Make。

部署文件与本地配置集中在 `infra/`，数据库初始化 SQL 放在 `scripts/database/`，日常操作在仓库根目录直接执行 `make`：

```powershell
make install          # 安装依赖
make config           # 首次运行：由 infra/.env.example 生成 infra/.env，已有配置不会被覆盖
make infra-up         # 启动 PostgreSQL 与 MinIO
make db-migrate       # 执行 Prisma 迁移
make db-seed-mock     # 写入 100 家供应商 Mock 数据
make db-seed-admin    # 按 infra/.env 中的 ADMIN_* 创建或重置管理员

make dev              # 开发模式
# 或生产模式
make build
make start
```

运行 `make help` 查看全部命令；`make config-check` 可校验 `infra/.env` 与 Compose 配置。`infra/.env` 已被 `.gitignore` 忽略，请勿提交真实密钥。

启动后访问 `http://localhost:3000`。管理员账号见 `infra/.env` 中的 `ADMIN_USERNAME` 与 `ADMIN_PASSWORD`（默认用户名为 `admin`）。

## 数据库快速验证

本地 `infra/docker-compose.yml` 使用非默认端口，避免与本机已有基础设施冲突：

| 服务 | 端口 |
|---|---:|
| PostgreSQL | `25432` |
| MinIO API | `19000` |
| MinIO 控制台 | `19001` |

在 PostgreSQL 16 测试库中依次执行：

```sql
\i scripts/database/schema.sql
\i scripts/database/seed_mock_100.sql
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
