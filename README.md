<div align="center">

<img src="src/app/icon.svg" alt="星谱 StarAtlas 标识" width="88" height="88" />

# 星谱 StarAtlas

**让供应商主数据清晰、可评级、可追溯。**

[![License](https://img.shields.io/badge/license-Apache--2.0-D99A00?style=flat-square)](LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-15-0B222E?style=flat-square)
![React](https://img.shields.io/badge/React-19-0B222E?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-2563EB?style=flat-square)

面向企业内部的供应商名录、五星评级与审计追溯平台。

<img src="docs/assets/readme/hero.svg" alt="星谱 StarAtlas：供应商主数据，一张可追溯的星图" width="100%" />

</div>

## 为什么是星谱

供应商信息不应该散落在 Excel、邮件和多个业务系统里。星谱把企业的供应关系收进一张可查询、可评级、可追溯的主数据图谱。**“星”**代表 1～5 星供应商评级，**“谱”**代表统一、可查询、可追溯的供应商标谱。

| 主数据统一 | 评级有据可查 | 变更全程留痕 | 部署自主可控 |
|---|---|---|---|
| 供应商、联系人、地址、资质、分类与附件沉淀在同一套数据模型中。 | 每次评级都保留星级、依据、评级人与时间，形成连续的历史记录。 | 登录、维护、评级、导入导出和用户变更均进入审计日志。 | 应用、数据库与对象存储均可通过 Docker Compose 在本地或内网运行。 |

## 功能全景

| 模块 | 核心能力 |
|---|---|
| 工作台 | 供应商规模、合作状态、评级分布与近期动态集中呈现 |
| 供应商名录 | 服务端分页与筛选、详情档案、联系人、地址、资质与附件 |
| 五星评级 | 1～5 星评级、评级依据、评级历史与未评级识别 |
| 分类管理 | 多级分类与供应商分类关系维护 |
| 导入导出 | Excel 模板导入、字段校验与筛选结果导出 |
| 审计日志 | 按操作者、动作、对象与时间检索完整操作轨迹 |
| 用户与权限 | 管理员可维护数据，普通用户只读查询，登录基于服务端会话 |
| 附件管理 | 基于 MinIO 的对象存储，上传、下载与业务档案关联 |

## 系统架构

<img src="docs/assets/readme/architecture.svg" alt="星谱 StarAtlas 分层系统架构" width="100%" />

应用基于 **Next.js 15 App Router、React 19、TypeScript 与 Tailwind CSS** 构建，使用 **PostgreSQL 16** 存储业务数据、**MinIO** 存储附件，通过 **Prisma** 统一访问数据库。列表接口坚持服务端分页与筛选，查询只选取必要字段，写操作在服务端完成身份、权限与输入校验。

## 供应商全生命周期

<img src="docs/assets/readme/lifecycle.svg" alt="从准入建档到审计追溯的供应商全生命周期" width="100%" />

## 快速开始

### 环境要求

- Node.js 22 或更高版本
- pnpm 10
- Docker Desktop
- GNU Make

### 启动项目

仓库根目录通过 `make` 提供统一命令入口，首次运行按顺序执行：

```powershell
make install          # 安装依赖
make config           # 从 infra/.env.example 生成本地配置，不覆盖已有文件
make infra-up         # 启动 PostgreSQL 与 MinIO
make db-migrate       # 执行 Prisma 迁移
make db-seed-mock     # 写入 100 家供应商演示数据
make db-seed-admin    # 创建或重置管理员

make dev              # 启动开发服务
```

生产模式：

```powershell
make build
make start
```

启动后访问 <http://localhost:3000>。管理员账号读取 `infra/.env` 中的 `ADMIN_USERNAME` 与 `ADMIN_PASSWORD`，默认用户名为 `admin`。`infra/.env` 已被 `.gitignore` 忽略，请不要提交真实口令或密钥。

### Docker 部署（Ubuntu）

生产单机部署使用 `infra/docker-compose.prod.yml`，包含应用、PostgreSQL、MinIO 与一次性数据库迁移任务。首次部署：

```bash
cp infra/.env.production.example infra/.env.production
# 编辑 infra/.env.production：APP_URL、STORAGE_ENDPOINT、AUTH_SECRET、数据库与 MinIO 密码
docker compose --env-file infra/.env.production -f infra/docker-compose.prod.yml up -d --build
docker compose --env-file infra/.env.production -f infra/docker-compose.prod.yml --profile admin run --rm admin
```

也可以在仓库根目录执行 `make docker-prod-up` 与 `make docker-prod-admin`。`STORAGE_ENDPOINT` 必须是浏览器可访问的 MinIO 地址，不能填写容器服务名。完整步骤、升级、离线镜像导入与反向代理说明见[实施与验收文档](docs/03-实施与验收文档.md)。

### 本地端口

本地基础设施使用非默认端口，避免和机器上已有的 PostgreSQL、MinIO 冲突。

| 服务 | 地址 | 用途 |
|---|---:|---|
| StarAtlas | `http://localhost:3000` | Web 应用 |
| PostgreSQL | `localhost:25432` | 业务数据库 |
| MinIO API | `localhost:19000` | 附件对象存储 |
| MinIO Console | `http://localhost:19001` | 对象存储管理界面 |

### 常用命令

| 命令 | 说明 |
|---|---|
| `make help` | 查看分组命令与快速开始 |
| `make config-check` | 校验 `infra/.env` 与 Compose 配置 |
| `make check` | 依次执行 TypeScript 类型检查、ESLint 与单元测试 |
| `make test-e2e` | 运行 Playwright 端到端测试 |
| `make infra-logs` | 查看本地基础设施日志 |
| `make infra-down` | 停止 PostgreSQL 与 MinIO，保留数据卷 |
| `make docker-build` | 构建应用容器镜像 |
| `make docker-prod-config` | 校验生产 Compose 配置 |
| `make docker-prod-up` | 构建并启动生产整套服务 |
| `make docker-prod-down` | 停止生产整套服务，保留数据卷 |
| `make docker-prod-logs` | 查看生产应用日志 |
| `make docker-prod-admin` | 创建或重置生产管理员 |

## 项目结构

```text
star-atlas/
├─ src/
│  ├─ app/              # 页面路由、布局与 API Route
│  ├─ modules/          # 按领域划分的业务模块
│  ├─ shared/           # 公共组件、认证与通用工具
│  └─ generated/        # Prisma 自动生成代码（不提交）
├─ prisma/              # 数据模型与迁移
├─ scripts/             # Makefile 命令实现、数据库与配置脚本
├─ infra/               # Docker Compose、Dockerfile 与本地配置模板
├─ tests/               # 单元测试、端到端测试与 Mock 数据
├─ docs/                # 设计文档与 README 视觉素材
├─ Makefile             # 仓库根目录统一命令入口
├─ AGENTS.md            # 仓库开发与编码规范
└─ LICENSE              # Apache License 2.0
```

## 演示数据

项目内置 100 家虚构供应商组成的完整演示数据。数据覆盖供应商、联系人、地址、资质、分类关系与评级历史，可用于本地开发、导入测试与验收。

| 指标 | 数量 |
|---|---:|
| 供应商 | 100 |
| 联系人 / 地址 | 100 / 100 |
| 资质记录 | 150 |
| 评级历史 | 73 |
| 分类 / 分类关系 | 12 / 150 |
| 已评级 / 未评级供应商 | 73 / 27 |

Mock 数据位于 `tests/fixtures/mock-data/`，包含可直接用 Excel 查看的 CSV、结构化 JSON 和统计摘要。详细分布与验收口径见[新版实施与验收文档](docs/03-实施与验收文档.md)。

## 文档

| 文档 | 内容 |
|---|---|
| [系统设计文档](docs/01-系统设计文档.md) | 产品范围、权限模型、系统架构、数据模型、接口与安全设计 |
| [实施与验收文档](docs/02-实施与验收文档.md) | 环境、实施里程碑、测试方案、部署步骤与逐项验收标准 |
| [新版实施与验收文档](docs/03-实施与验收文档.md) | 当前交付状态、启动命令、测试、部署与逐项验收清单 |
| [AI 编码规范](AGENTS.md) | 仓库结构、TypeScript、UI、数据、测试与 Git 提交规范 |
| [Apache License 2.0](LICENSE) | 项目开源许可证 |

## 质量保障

提交前运行：

```powershell
make check
```

涉及构建配置、路由或公共组件时，请再运行 `make build`。仓库要求 TypeScript 严格模式、ESLint、Vitest 单元测试与 Playwright 端到端测试均保持通过；列表接口必须分页并只读取必要字段，公共 UI 能力优先沉淀到 `src/shared/`。

## 许可证

本项目依据 [Apache License 2.0](LICENSE) 授权。
