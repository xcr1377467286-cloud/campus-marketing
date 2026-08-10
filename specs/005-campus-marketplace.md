# 005：校园二手交易与闲置物品流转平台

> 状态：实现中
> 关联事项：课程大作业选题二

## 目标

在校学生可以发布、浏览、搜索和购买闲置物品，通过模拟交易流程串联商品管理、用户行为与后台治理，构建一个完整的校园二手交易 Web 应用。

## 用户故事

- 作为一名在校学生，我希望注册账号并登录平台，以便发布和管理自己的闲置物品。
- 作为一名买家，我希望按关键词搜索和按分类筛选商品，以便快速找到感兴趣的闲置物品。
- 作为一名卖家，我希望发布闲置物品（含标题、描述、价格、成色、分类和图片），以便其他同学看到并购买。
- 作为一名买家，我希望查看商品详情并发起购买意向，以便与卖家完成模拟交易。
- 作为一名用户，我希望收藏感兴趣的商品，以便后续查看和对比。

## 范围

- 用户注册与登录（模拟身份认证，不接入 CAS/SSO）。
- 商品发布、编辑、删除（含图片 URL、分类、成色、原价与售价）。
- 商品列表浏览，支持关键词搜索、分类筛选和分页。
- 商品详情展示。
- 模拟购买流程：买家发起购买 → 商品状态变更 → 交易记录生成。
- 收藏功能：添加/取消收藏、查看收藏列表。
- 用户中心：我的发布、我的收藏、购买记录。
- 平台初始种子数据（若干示例用户和商品）。

## 非目标

- 不接入真实支付系统（微信支付、支付宝等）。
- 不接入真实物流和快递跟踪。
- 不实现即时通讯（IM）/私信功能。
- 不实现评价系统。
- 不实现 OAuth/第三方登录。
- 不实现图片上传（使用图片 URL 替代）。
- 不实现后台管理系统（仅提供 API 层面的治理能力）。

## 业务规则

### 用户
- **BR-U01**：用户名 2-20 字符，仅允许中英文、数字和下划线，全局唯一。
- **BR-U02**：密码 6-100 字符，服务端存储哈希值。
- **BR-U03**：登录成功后返回认证令牌（token），后续请求需在 Authorization 头携带。

### 商品
- **BR-P01**：商品标题 2-80 字符，描述 2-500 字符，去首尾空白后校验。
- **BR-P02**：售价必须大于 0，原价可选且必须大于等于售价或为空。
- **BR-P03**：分类必须为预设值：数码电子、书籍教材、生活用品、服饰美妆、运动户外、其他。
- **BR-P04**：成色必须为预设值：全新、几乎全新、轻微使用痕迹、明显使用痕迹。
- **BR-P05**：商品状态包括：available（在售）、reserved（已预定）、sold（已售出）。
- **BR-P06**：只有商品发布者（seller）可以编辑或删除自己的商品。
- **BR-P07**：商品列表默认按 created_at 降序排列，支持按 price 升降序排列。
- **BR-P08**：商品列表支持关键词搜索（匹配标题和描述，不区分 ASCII 大小写）和分类筛选。
- **BR-P09**：商品列表支持分页，默认 page=1，pageSize=20，pageSize 最大 100。
- **BR-P10**：商品图片以 JSON 字符串数组形式存储 URL，最多 9 张。

### 交易
- **BR-T01**：买家不能购买自己发布的商品。
- **BR-T02**：只有状态为 available 的商品才能被购买。
- **BR-T03**：发起购买后商品状态变为 sold，记录 buyer_id 和交易时间。
- **BR-T04**：交易记录不可撤销，不模拟退款/退货流程。

### 收藏
- **BR-F01**：同一用户对同一商品不可重复收藏。
- **BR-F02**：取消收藏（再次调用）返回成功且收藏关系被删除。

## Contract 影响

- 结论：新增。
- 理由或影响摘要：本平台为全新功能，新增用户认证、商品管理、交易和收藏 API。
- OpenAPI operation：
  - `POST /api/auth/register`、`POST /api/auth/login`、`GET /api/auth/me`
  - `GET /api/products`、`GET /api/products/{id}`、`POST /api/products`、`PUT /api/products/{id}`、`DELETE /api/products/{id}`
  - `POST /api/products/{id}/buy`
  - `POST /api/products/{id}/favorite`、`GET /api/favorites`
  - 保留原有 `GET /api/health`
- 迁移 / 废弃安排：无。

## 验收标准

### 用户认证
- **AC-01**：给定合法的用户名和密码，当请求 `POST /api/auth/register` 时，响应为 200，返回用户信息和认证令牌。
- **AC-02**：给定已注册的用户名和正确密码，当请求 `POST /api/auth/login` 时，响应为 200，返回用户信息和认证令牌。
- **AC-03**：给定重复的用户名，当请求注册时，响应为 400 和 VALIDATION_FAILED。
- **AC-04**：给定错误密码，当请求登录时，响应为 400 和 VALIDATION_FAILED。
- **AC-05**：给定有效的令牌，当请求 `GET /api/auth/me` 时，响应为 200，返回当前用户信息。

### 商品管理
- **AC-06**：给定合法的商品数据，当卖家请求 `POST /api/products` 时，响应为 200，返回创建的商品。
- **AC-07**：给定为非卖家身份的请求，当请求 `PUT /api/products/{id}` 或 `DELETE /api/products/{id}` 时，响应为 403。
- **AC-08**：给定关键词 `手机`，当请求 `GET /api/products?keyword=手机` 时，响应仅包含标题或描述含 `手机` 的商品。
- **AC-09**：给定分类 `数码电子`，当请求 `GET /api/products?category=数码电子` 时，响应仅包含该分类的商品。
- **AC-10**：给定 page=1&pageSize=10，当请求 `GET /api/products` 时，响应最多包含 10 条商品，并返回分页信息。
- **AC-11**：给定商品列表为空，当请求 `GET /api/products` 时，响应为 200 和 `{ "data": [], "pagination": { "page": 1, "pageSize": 20, "total": 0 } }`。

### 交易
- **AC-12**：给定在售商品和非卖家的买家，当请求 `POST /api/products/{id}/buy` 时，响应为 200，商品状态变为 sold。
- **AC-13**：给定卖家尝试购买自己的商品，当请求 `POST /api/products/{id}/buy` 时，响应为 400。
- **AC-14**：给定已售出的商品，当请求购买时，响应为 400 和状态冲突错误。

### 收藏
- **AC-15**：给定在售商品，当用户请求 `POST /api/products/{id}/favorite` 时，商品被添加到收藏列表。
- **AC-16**：给定已收藏的商品，当用户再次请求 `POST /api/products/{id}/favorite` 时，收藏被取消。

### 前端
- **AC-17**：当用户打开首页时，看到商品列表、搜索框和分类筛选栏，支持加载、成功、空结果和错误四种状态。
- **AC-18**：当用户在手机视口（375px）和桌面视口（1280px）查看首页时，商品卡片分别在单列和双列排列，无横向溢出。
- **AC-19**：当未登录用户点击发布商品或购买时，页面弹出登录提示或跳转登录页。
- **AC-20**：当用户登录后，可以在用户中心查看自己发布的商品、收藏的商品和购买记录。

## 验证映射

| AC    | 验证方式       | 命令或可复现步骤                                    |
| ----- | -------------- | --------------------------------------------------- |
| AC-01 | API Test       | `npm run test --workspace backend`                  |
| AC-02 | API Test       | `npm run test --workspace backend`                  |
| AC-03 | API Test       | `npm run test --workspace backend`                  |
| AC-04 | API Test       | `npm run test --workspace backend`                  |
| AC-05 | API Test       | `npm run test --workspace backend`                  |
| AC-06 | API Test       | `npm run test --workspace backend`                  |
| AC-07 | API Test       | `npm run test --workspace backend`                  |
| AC-08 | API Test       | `npm run test --workspace backend`                  |
| AC-09 | API Test       | `npm run test --workspace backend`                  |
| AC-10 | API Test       | `npm run test --workspace backend`                  |
| AC-11 | API Test       | `npm run test --workspace backend`                  |
| AC-12 | API Test       | `npm run test --workspace backend`                  |
| AC-13 | API Test       | `npm run test --workspace backend`                  |
| AC-14 | API Test       | `npm run test --workspace backend`                  |
| AC-15 | API Test       | `npm run test --workspace backend`                  |
| AC-16 | API Test       | `npm run test --workspace backend`                  |
| AC-17 | E2E / 人工     | `npm run dev` 后访问 http://localhost:3000          |
| AC-18 | E2E / 人工     | 在不同视口下检查页面布局                            |
| AC-19 | E2E / 人工     | 未登录状态下点击购买/发布按钮                       |
| AC-20 | E2E / 人工     | 登录后访问 `/mypage`                                |

## 验收记录

- `npm run check`：待执行。
- 人工验收：待执行。
