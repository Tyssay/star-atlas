# StarAtlas 开发命令，请在仓库根目录执行 make <target>。
.DEFAULT_GOAL := help
COMPOSE := docker compose --env-file infra/.env -f infra/docker-compose.yml
DOCKERFILE := infra/Dockerfile
IMAGE ?= star-atlas:local

ifeq ($(OS),Windows_NT)
SHELL := powershell.exe
.SHELLFLAGS := -NoProfile -Command
else
SHELL := /bin/sh
.SHELLFLAGS := -c
endif

.PHONY: help info config setup config-check install infra-up infra-down infra-logs dev build start db-generate db-migrate db-seed-mock db-seed-admin typecheck lint test test-e2e check docker-build

##@ 🧭 帮助与信息
help: ## 显示分组帮助和快速开始
	@node scripts/tooling/make-help.mjs
info: ## 查看分支、提交和本机目录约定
	@node scripts/tooling/make-help.mjs --info

##@ 📦 本地开发
config: ## 初始化 infra/.env（保留已有配置）
	@node scripts/config/setup-config.mjs
setup: config
config-check: ## 检查 infra/.env 必填变量与 Compose 配置
	@node scripts/config/config-check.mjs
install: ## 安装项目依赖
	pnpm install
infra-up: ## 启动 PostgreSQL、MinIO
	$(COMPOSE) up -d postgres minio
infra-down: ## 停止本地基础设施，保留数据卷
	$(COMPOSE) down
infra-logs: ## 查看本地基础设施日志
	$(COMPOSE) logs -f

##@ 🏗️ 构建与运行
dev: config-check ## 前台运行开发服务
	pnpm dev
build: ## 构建生产版本
	pnpm build
start: config-check ## 前台运行生产服务
	pnpm start

##@ 🗃️ 数据库与账号
db-generate: ## 生成 Prisma Client
	pnpm db:generate
db-migrate: config-check ## 执行数据库迁移
	pnpm db:migrate
db-seed-mock: config-check ## 写入 100 家供应商 Mock 数据
	pnpm db:seed:mock
db-seed-admin: config-check ## 创建或重置管理员账号
	pnpm db:seed:admin

##@ 🧪 质量检查
typecheck: ## 检查 TypeScript 类型
	pnpm typecheck
lint: ## 运行 ESLint
	pnpm lint
test: ## 运行单元测试
	pnpm test
test-e2e: ## 运行 Playwright 端到端测试
	pnpm test:e2e
check: ## 依次运行类型检查、Lint 和单元测试
	pnpm typecheck
	pnpm lint
	pnpm test

##@ 🐳 镜像
docker-build: ## 构建镜像：IMAGE=star-atlas:local
	docker build -f $(DOCKERFILE) -t $(IMAGE) .
