# Grabit - 商品库存监控与自动下单

监控电商商品库存状态，有货时自动发送邮件提醒或执行自动下单。

## 功能特点

- **多平台支持**：京东、淘宝、天猫、拼多多、Amazon、eBay 等
- **实时监控**：定时检查商品库存状态
- **邮件提醒**：商品有货时立即发送通知
- **自动下单**：设置价格上限，在预算内自动下单
- **自托管**：使用 Docker Compose 部署到自己的服务器

## 技术栈

- **前端**：Next.js 14 + Tailwind CSS
- **后端**：Next.js API Routes + Prisma
- **数据库**：PostgreSQL
- **任务队列**：BullMQ + Redis
- **爬虫**：Playwright

## 快速开始

### 1. 安装依赖

确保已安装 [Node.js 20+](https://nodejs.org/) 和 [Docker](https://www.docker.com/)。

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库、Redis 和邮件服务。

### 3. 启动数据库

```bash
docker-compose up -d postgres redis
```

### 4. 初始化数据库

```bash
npx prisma generate
npx prisma db push
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 6. 启动后台任务（另一个终端）

```bash
npm run worker
```

## Docker 部署

使用 Docker Compose 一键部署：

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

## 项目结构

```
grabit/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API 路由
│   │   ├── dashboard/         # 用户仪表板
│   │   ├── login/            # 登录页面
│   │   └── register/         # 注册页面
│   ├── components/            # React 组件
│   ├── lib/                   # 工具函数
│   │   ├── scrapers/         # 网站爬虫
│   │   ├── auth.ts           # 认证配置
│   │   ├── db.ts             # 数据库
│   │   └── email.ts          # 邮件服务
│   └── workers/               # 后台任务
├── prisma/
│   └── schema.prisma          # 数据库模型
├── docker-compose.yml
└── package.json
```

## 配置说明

### 环境变量

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | PostgreSQL 连接字符串 |
| `REDIS_URL` | Redis 连接字符串 |
| `NEXTAUTH_SECRET` | NextAuth 密钥 |
| `NEXTAUTH_URL` | 应用 URL |
| `SMTP_HOST` | SMTP 服务器地址 |
| `SMTP_PORT` | SMTP 端口 |
| `SMTP_USER` | SMTP 用户名 |
| `SMTP_PASS` | SMTP 密码 |
| `EMAIL_FROM` | 发件人地址 |

## License

MIT
