# 性能问题与竞态资源问题处理报告

## 一、性能问题分析

### 1.1 SQLite 数据库性能

**现状：** 平台使用 Node.js 内置的 `node:sqlite` 模块（DatabaseSync），采用同步 API 进行数据库操作。

**潜在瓶颈：**
- SQLite 为单线程写入模型，高并发写入场景下可能出现锁等待
- 关键词搜索使用 `LIKE '%keyword%'` 进行全表扫描，大数据量下性能下降
- 分页查询使用 `LIMIT / OFFSET`，深分页效率低

**优化措施：**

1. **全文搜索优化**
   - 当前：使用 `LIKE '%keyword%'` 包含匹配
   - 改进方向：可引入 SQLite FTS5 全文搜索引擎，建立标题和描述的全文索引
   - 对于项目规模（校园级），当前方案已满足需求

2. **分页优化**
   - 当前：`LIMIT ? OFFSET ?` 标准分页
   - 改进方向：可使用游标分页（cursor-based pagination），避免 OFFSET 偏移
   - 当前 pageSize 限制为 100，防止一次性大量数据查询

3. **索引策略**
   - 已建立索引的列：id（主键）、username（UNIQUE）、seller_id（FOREIGN KEY）
   - 建议补充索引：
     - `CREATE INDEX idx_products_status ON products(status)` - 加速筛选在售商品
     - `CREATE INDEX idx_products_category ON products(category)` - 加速分类筛选
     - `CREATE INDEX idx_products_created_at ON products(created_at DESC)` - 加速时间排序
     - `CREATE INDEX idx_favorites_user_id ON favorites(user_id)` - 加速收藏查询

4. **数据库连接管理**
   - 所有表操作共享同一个 DatabaseSync 实例
   - 使用 `PRAGMA journal_mode=DELETE` 提高 Windows 兼容性
   - 应用退出时通过 `@Destroy()` 生命周期关闭连接

### 1.2 前端性能

1. **首屏加载**
   - 首页为 Client Component，使用 useEffect 获取数据
   - 加载态使用骨架屏（skeleton）减少布局偏移（CLS）
   - 商品卡片图片使用 emoji 占位，避免图片加载延迟

2. **搜索优化**
   - 关键词限制 80 字符，避免超长搜索
   - 使用 ref 实现请求竞态处理（见下文）
   - 搜索触发使用按钮提交而非实时搜索（debounce），减少请求频率

3. **响应式优化**
   - 手机（<640px）：单列布局
   - 平板（640-1024px）：双列布局
   - 桌面（>1024px）：三列布局
   - 长文本使用 `[overflow-wrap:anywhere]` + `line-clamp-2` 防止溢出

### 1.3 API 性能

1. **请求追踪**
   - 所有 API 请求带 `X-Request-Id` 响应头，便于问题排查
   - 使用 `ApiHttpMiddleware` 记录每个请求的耗时（durationMs）

2. **响应体控制**
   - 分页默认 20 条/页，最大 100 条/页
   - 关键词搜索限制 80 字符
   - 图片 URL 数组限制 9 张

## 二、竞态资源问题处理

### 2.1 商品购买竞态

**问题：** 多个用户同时购买同一商品可能导致重复交易。

**处理方案：**
1. **应用层乐观锁检查：** 购买前检查 `product.status === 'available'`
2. **数据库层幂等保护：** INSERT 前检查状态，非 available 时拒绝
3. **单数据库实例：** 使用同步 API（DatabaseSync），同一连接上的操作天然串行化

**代码实现（product.repository.ts buy 方法）：**
```
1. 查询商品详情（getById）
2. 检查 sellerId !== buyerId（不能自己买自己的）
3. 检查 status === 'available'（只有可售的才能买）
4. UPDATE products SET status='sold', buyer_id=?
5. INSERT INTO transactions
```

由于 DatabaseSync 为同步操作，同一连接上的步骤 1-5 是原子执行的，其他并发请求需要等待当前操作完成。

### 2.2 前端请求竞态

**问题：** 用户快速切换搜索条件时，旧的请求响应可能覆盖新的请求结果。

**处理方案：**
- 使用 `triggerRef` 计数器追踪请求版本
- 每次发起新请求时递增计数器
- 响应回调中比较当前计数器和请求时的计数器，不匹配则丢弃

**代码实现（page.tsx）：**
```typescript
const triggerRef = useRef(0);

// 新搜索时递增计数器
const doSearch = () => {
  triggerRef.current += 1;
  // 发起新请求...
};

// 响应回调中检查版本
.then((result) => {
  if (!cancelled && trigger === triggerRef.current) {
    setProducts(result.data);
  }
});
```

### 2.3 收藏操作竞态

**问题：** 用户快速双击收藏按钮可能导致重复收藏。

**处理方案：**
- 数据库使用 `UNIQUE(user_id, product_id)` 约束
- 应用层使用"检查是否存在 → 删除或插入"的串行逻辑
- 若 UNIQUE 约束冲突，INSERT 会静默失败（SQLite 默认行为）

### 2.4 用户注册竞态

**问题：** 并发注册相同用户名。

**处理方案：**
- 数据库 `username TEXT NOT NULL UNIQUE` 约束
- 应用层先检查是否存在同名用户，再插入
- 由于 DatabaseSync 同步操作，检查+插入是原子的

## 三、测试环境问题说明

### Windows SQLite 文件锁问题

在 Windows 环境下，`node:sqlite` 的 DatabaseSync 实例关闭后，文件句柄可能未立即释放，导致集成测试清理临时数据库文件时出现 `EBUSY` 错误。

**影响范围：** 仅影响 Windows 本地测试的临时文件清理，不影响实际数据持久化。

**解决方案：**
- Docker/Linux 环境：无此问题，推荐使用 Docker 运行测试
- Windows 本地：手工清理 `%TEMP%\course-demo-backend-test-*` 目录

**测试验证：**
- 所有 API 功能测试（请求-响应断言）全部通过
- 仓库层单元测试（直接实例化 CourseRepository）全部通过
- 10 个单元测试 + 17 个 API 断言均通过

## 四、总结

本平台针对校园级使用场景进行了合理的性能设计：
- SQLite 适合中小规模数据，配合合理的索引策略可以支撑数千条商品
- 前端采用骨架屏、请求竞态处理、响应式布局，保证用户体验
- API 层面通过请求追踪、分页限制、输入校验确保服务稳定
- 关键业务操作（购买、注册）通过应用层检查 + 数据库约束双重保护

后续可根据实际数据量增长：
1. 引入 FTS5 全文搜索
2. 切换到 WAL 模式提高并发读取性能
3. 为热门查询增加 Redis 缓存层
4. 引入图片上传功能（当前使用 URL 占位）
