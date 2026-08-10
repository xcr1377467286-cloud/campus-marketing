# 校园二手交易与闲置物品流转平台

## GitHub 仓库地址
https://github.com/xcr1377467286-cloud/campus-marketing.git
若为私有仓库，已邀请：sunshinezxf@hotmail.com

## Docker 启动命令

### 方案一：Docker Compose（推荐）

```bash
# 1. 构建镜像（项目根目录下执行）
docker buildx build --platform linux/amd64 --tag campus-marketplace:latest --file infra/Dockerfile --load .

# 2. 启动服务
IMAGE_TAG=latest docker compose -f infra/compose.yaml up -d
```

### 方案二：直接使用 Docker 命令

```bash
# 构建镜像
docker buildx build --platform linux/amd64 --tag campus-marketplace:latest --file infra/Dockerfile --load .

# 运行容器
docker run -d \
  --name campus-marketplace \
  -p 3000:3000 \
  -v campus-marketplace-data:/app/backend/data \
  campus-marketplace:latest
```

### 方案三：npm run build:image

```bash
# 使用脚本构建（Linux/Mac 环境）
npm run build:image -- --platform linux/amd64 --tag campus-marketplace:latest
```

## 数据库和资源文件挂载说明

### 数据库文件
- SQLite 数据库文件位于容器内路径：`/app/backend/data/campus-marketplace.sqlite`
- 使用 Docker Volume 持久化数据：`campus-marketplace-data:/app/backend/data`
- 首次启动时自动创建数据库表并插入种子数据（3 个示例用户 + 8 个示例商品）

### 环境变量

| 变量名          | 默认值                                     | 说明           |
| --------------- | ------------------------------------------ | -------------- |
| FRONTEND_PORT   | 3000                                       | 前端服务端口   |
| BACKEND_PORT    | 7001                                       | 后端 API 端口  |
| DATABASE_PATH   | /app/backend/data/campus-marketplace.sqlite | 数据库文件路径 |

## Web 服务访问地址

- 开发环境：http://localhost:3000
- 后端 API 健康检查：http://localhost:3000/api/health

## 测试账号（种子数据）

| 用户名 | 密码   | 学院           |
| ------ | ------ | -------------- |
| 张三   | 123456 | 计算机学院     |
| 李四   | 123456 | 电子信息学院   |
| 王五   | 123456 | 机械工程学院   |

## 技术栈

- 前端：Next.js 16、React 19、TypeScript、Tailwind CSS 4
- 后端：Midway.js 4、Koa、TypeScript
- 数据库：Node.js 内置 SQLite
- 容器化：Docker + Docker Compose
- API 契约：OpenAPI 3.1

## 功能列表

1. 用户注册与登录（Bearer Token 认证）
2. 商品发布、编辑、删除
3. 商品列表浏览（关键词搜索、分类筛选、排序、分页）
4. 商品详情查看
5. 模拟购买流程
6. 商品收藏与取消
7. 用户中心（我的发布、我的收藏、购买记录）
8. 响应式布局（手机单列 / 桌面三列）

## 课程印象最深刻的内容

通过本次大作业完整经历了一个 Web 全栈项目的开发流程：从 Spec 编写、OpenAPI 契约设计，到 Midway.js 后端 API 开发、Next.js 前端页面实现，再到 Docker 容器化部署。深刻理解了前后端分离架构中"契约优先"的重要性，以及 SQLite 数据库的事务处理和竞态资源保护机制。

## 课程改进建议

建议增加更多关于前端状态管理和性能优化的实践内容，例如 React Server Components 的最佳实践、图片懒加载和缓存策略等。
