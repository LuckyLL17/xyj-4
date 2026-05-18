# 社区团购拼团系统

一个纯前端实现的社区团购拼团系统，支持用户和团主两种角色，包含完整的拼团流程、库存管理和订单核销功能。

## 功能特性

### 用户认证系统

- **用户注册**：支持注册普通用户和团长两种角色
- **用户登录**：用户名密码登录，支持记住登录状态
- **用户注销**：安全退出登录
- **权限隔离**：不同角色有不同的功能权限

### 用户端功能

- **商品展示**：商品列表展示，支持分类筛选和关键词搜索
- **商品详情**：查看商品详细信息、价格、库存等
- **开团功能**：用户可以选择商品发起新的拼团
- **参团功能**：用户可以加入他人已发起的拼团
- **拼团倒计时**：实时显示拼团剩余时间
- **我的拼团**：查看所有拼团记录，支持按状态筛选（进行中/成功/失败）
- **提货码**：拼团成功后自动生成提货码

### 团长端功能

- **发起团购**：创建新商品并设置拼团参数（价格、人数、时长等）
- **订单管理**：查看自己发起的所有拼团
- **查看团员**：查看每个拼团的团员列表
- **核销提货**：支持扫描或手动输入提货码进行核销

### 核心功能

- **库存管理**：开团/参团时自动扣减库存，拼团失败自动回滚库存
- **拼团状态管理**：
  - 进行中（pending）：拼团未结束且未达到成团人数
  - 成功（success）：达到成团人数或拼团结束时满足条件
  - 失败（failed）：拼团结束时未达到成团人数
- **本地缓存**：所有数据存储在浏览器localStorage中
- **Mock API**：模拟后端API接口，支持异步操作
- **响应式设计**：支持桌面和移动端访问

## 项目结构

```
.
├── index.html      # 主页面HTML
├── styles.css      # 样式文件
├── script.js       # JavaScript核心逻辑
└── README.md       # 说明文档
```

## 快速开始

1. **打开项目**
   - 直接在浏览器中打开 `index.html` 文件
   - 或者使用本地服务器运行：
     ```bash
     # 使用Python
     python -m http.server 8080

     # 使用Node.js (需要安装http-server)
     http-server -p 8080

     # 使用VS Code Live Server插件
     ```
2. **用户注册与登录**
   - 首次使用需要注册账号
   - 注册时可选择角色：普通用户 或 团长
   - 系统提供默认测试账号：
     - 用户名：zhangsan，密码：123456（普通用户）
     - 用户名：lisi，密码：123456（团长）
     - 用户名：wangwu，密码：123456（普通用户）
3. **角色权限说明**
   - **普通用户**：可以浏览商品、开团、参团、查看自己的拼团记录
   - **团长**：拥有普通用户所有权限，额外可以：发起团购、管理订单、核销提货码
   - **角色切换**：团长可以切换为用户角色体验用户功能，普通用户无法切换为团长角色

## 使用说明

### 用户注册与登录

#### 1. 用户注册

- 点击右上角「注册」按钮
- 填写注册信息：
  - 用户名：2-20个字符
  - 密码：至少6位
  - 确认密码：再次输入密码
  - 选择角色：普通用户 或 团长
- 点击「注册」提交
- 注册成功后自动登录

#### 2. 用户登录

- 点击右上角「登录」按钮
- 输入用户名和密码
- 点击「登录」提交
- 登录成功后显示用户名和角色

#### 3. 用户注销

- 点击右上角「退出」按钮
- 确认后退出登录，返回未登录状态

### 权限隔离机制

#### 功能访问权限

| 功能     | 未登录用户     | 普通用户 | 团长 |
| ------ | --------- | ---- | -- |
| 浏览商品   | ✅         | ✅    | ✅  |
| 搜索商品   | ✅         | ✅    | ✅  |
| 查看商品详情 | ✅         | ✅    | ✅  |
| 开团     | ❌（需登录）    | ✅    | ✅  |
| 参团     | ❌（需登录）    | ✅    | ✅  |
| 我的拼团   | ❌（需登录）    | ✅    | ✅  |
| 发起团购   | ❌（需登录+团长） | ❌    | ✅  |
| 订单管理   | ❌（需登录+团长） | ❌    | ✅  |
| 核销提货   | ❌（需登录+团长） | ❌    | ✅  |

#### 数据隔离机制

- **用户数据隔离**：每个用户只能看到自己的拼团记录和订单
- **团长数据隔离**：团长只能管理自己发起的拼团和核销自己拼团的提货码
- **提货码隐私保护**：团长无法查看团员的完整提货码，只能查看提货状态（已提货/待提货）
- **团员列表权限**：团长只能查看自己发起的拼团的团员列表
- **登录状态持久化**：登录状态保存在localStorage中，刷新页面不会丢失

### 用户端操作流程

#### 1. 浏览商品

- 进入「首页」查看所有商品
- 使用顶部分类按钮筛选不同类别的商品
- 使用搜索框进行关键词搜索

#### 2. 查看商品详情

- 点击任意商品卡片进入商品详情页
- 查看商品价格、库存、拼团要求等信息
- 查看当前正在进行的拼团

#### 3. 开团

- 在商品详情页点击「开团」按钮
- 系统自动扣减库存，创建新拼团
- 开团者成为该拼团的团长

#### 4. 参团

- 在商品详情页点击「参团」按钮
- 选择要加入的拼团（如有多个）
- 系统扣减库存，加入拼团

#### 5. 查看我的拼团

- 进入「我的拼团」页面
- 使用标签筛选不同状态的拼团
- 点击「查看拼团」查看详细信息
- 拼团成功后可查看提货码

### 团长端操作流程

#### 1. 发起团购

- 切换到团长角色
- 进入「团长端」→「发起团购」
- 填写商品信息：
  - 商品名称、分类
  - 原价、拼团价
  - 库存数量
  - 成团人数（最小2人）、最大人数
  - 拼团时长（小时）
  - 商品图片（可选）、描述
- 点击「发起团购」提交

#### 2. 订单管理

- 进入「团长端」→「订单管理」
- 查看所有自己发起的拼团
- 点击「查看团员」查看团员列表和提货状态（已提货/待提货）
- **注意**：为保护用户隐私，团长无法查看团员的完整提货码
- 点击「查看详情」查看拼团详细信息

#### 3. 核销提货

- 进入「团长端」→「核销提货」
- 用户出示自己的提货码（在「我的拼团」中查看）
- 输入用户提供的提货码
- 点击「核销」按钮
- 系统确认后显示核销成功信息

## 核心逻辑说明

### 拼团状态转换

```
进行中(pending)
    │
    ├── 达到最大人数 → 成功(success) → 生成提货码
    │
    ├── 拼团超时且达到最小人数 → 成功(success) → 生成提货码
    │
    └── 拼团超时未达到最小人数 → 失败(failed) → 库存回滚
```

### 库存管理机制

1. **开团/参团时**：
   - 检查库存是否充足
   - 锁定（扣减）对应数量的库存
   - 库存不足时提示用户
2. **拼团成功时**：
   - 库存保持扣减状态
   - 为每位团员生成提货码
3. **拼团失败时**：
   - 自动回滚所有团员的库存
   - 订单状态标记为失败

### 提货码机制

- 拼团成功后自动为每位团员生成6位大写字母+数字的提货码
- 提货码唯一且不可重复使用
- 核销后标记为已使用，记录核销时间

### 本地缓存数据结构

```javascript
// 用户列表
group_buy_users: [
  {
    id: "user_001",
    username: "zhangsan",
    password: "123456",
    name: "张三",
    role: "user",
    createdAt: 1234567890
  }
]

// 商品列表
group_buy_products: [
  {
    id: "prod_001",
    name: "商品名称",
    category: "fruit",
    originalPrice: 9.9,
    groupPrice: 6.9,
    stock: 100,
    minPeople: 3,
    maxPeople: 10,
    duration: 24,
    image: "",
    description: "商品描述",
    createdAt: 1234567890,
    isActive: true
  }
]

// 拼团列表
group_buy_groups: [
  {
    id: "group_001",
    productId: "prod_001",
    leaderId: "user_001",
    leaderName: "张三",
    minPeople: 3,
    maxPeople: 10,
    currentPeople: 2,
    status: "pending",
    createdAt: 1234567890,
    endedAt: null,
    endTime: 1234567890 + 24*60*60*1000,
    members: [
      {
        id: "user_001",
        name: "张三",
        joinedAt: 1234567890,
        isLeader: true
      }
    ]
  }
]

// 订单列表
group_buy_orders: [
  {
    id: "order_001",
    orderNo: "ORD1234567890",
    productId: "prod_001",
    groupId: "group_001",
    userId: "user_001",
    userName: "张三",
    quantity: 1,
    unitPrice: 6.9,
    totalPrice: 6.9,
    productName: "商品名称",
    status: "pending",
    pickupCode: "ABC123",
    isPickedUp: false,
    pickedUpAt: null,
    createdAt: 1234567890
  }
]

// 提货码映射
group_buy_pickup_codes: {
  "ABC123": {
    orderId: "order_001",
    userId: "user_001",
    isUsed: false,
    createdAt: 1234567890,
    usedAt: null
  }
}

// 当前登录用户
group_buy_current_user: {
  id: "user_001",
  username: "zhangsan",
  name: "张三",
  role: "user",
  createdAt: 1234567890
}

// 当前显示角色（用于团长切换角色体验）
group_buy_current_role: "user"
```

## 技术栈

- **HTML5**：页面结构
- **CSS3**：样式布局，响应式设计
- **原生JavaScript**：业务逻辑实现
- **localStorage**：本地数据存储
- **CSS Flexbox/Grid**：响应式布局

## 数据初始化

首次打开页面时，系统会自动初始化6个示例商品：

1. 新鲜红富士苹果（水果）
2. 有机西兰花（蔬菜）
3. 精选五花肉（肉类）
4. 鲜活大闸蟹（海鲜）
5. 维达抽纸3提装（日用品）
6. 进口车厘子（水果）

## 注意事项

1. **数据存储**：所有数据存储在浏览器localStorage中，清除浏览器数据会丢失数据
2. **模拟数据**：使用Mock API模拟后端接口，所有操作均在本地完成
3. **拼团超时检查**：系统每分钟检查一次过期拼团，自动更新状态
4. **角色切换**：切换角色不影响数据，只是切换展示的功能界面
5. **测试建议**：可以使用不同的浏览器标签页或无痕模式模拟多个用户

***

## 可扩展功能模块（新增独立功能）

### 1. 虚拟购物车系统

**功能描述**：用户可以将多个商品加入购物车，一次性发起多个拼团，支持批量结算和库存预锁定。

**交互实现**：

- 商品详情页和商品卡片添加「加入购物车」按钮
- 顶部导航栏显示购物车图标和商品数量角标
- 购物车页面展示已选商品列表，支持修改数量、删除商品
- 一键开团功能：批量创建多个拼团订单
- 购物车数据本地持久化，刷新页面不丢失

**技术实现**：

- 新增 `shopping_cart` 本地存储字段，存储商品ID和数量
- 封装 `CartService` 管理购物车增删改查逻辑
- 使用事件委托处理购物车列表的交互事件
- 库存预检查：结算时验证所有商品库存是否充足

### 2. 拼团预约提醒系统

**功能描述**：用户可以预约即将开始的新品拼团，系统在开团前自动提醒用户参与。

**交互实现**：

- 商品详情页显示「开团提醒」按钮（针对未开始拼团）
- 个人中心新增「我的预约」页面，展示所有预约记录
- 预约成功后显示倒计时和预计开团时间
- 开团前5分钟页面弹窗提醒，支持一键跳转参团
- 支持取消预约功能

**技术实现**：

- 新增 `reservations` 数据表结构，存储用户ID、商品ID、预约时间
- 使用 `setInterval` 定时检查即将开团的预约
- 使用 `Notification API` 或页面内弹窗实现提醒功能
- 预约数据与本地存储同步

### 3. 拼团担保与保证金系统

**功能描述**：团长发起拼团时需缴纳虚拟保证金，拼团成功全额退还，失败扣除部分保证金作为补偿。

**交互实现**：

- 团长发起拼团时显示保证金缴纳提示
- 个人中心显示保证金余额和缴纳记录
- 保证金明细页面展示每笔保证金的缴纳、退还、扣除记录
- 拼团结果页显示保证金处理状态
- 余额不足时提示充值（虚拟充值，无真实支付）

**技术实现**：

- 新增 `deposit` 字段到用户表，记录保证金余额
- 新增 `deposit_records` 表记录保证金流水
- 封装 `DepositService` 管理保证金缴纳、退还、扣除逻辑
- 拼团状态变更时自动触发保证金处理

### 4. 邻里社区交流板块

**功能描述**：用户可以在社区板块发布拼团需求、分享购物心得、交流使用体验，增强社区互动性。

**交互实现**：

- 新增「社区」导航标签页
- 社区首页展示帖子列表，支持按分类筛选（求购/分享/问答）
- 发帖页面支持输入标题、内容、选择分类
- 帖子详情页展示评论列表，支持回复和点赞
- 个人中心展示「我的帖子」和「我的回复」

**技术实现**：

- 新增 `posts` 和 `comments` 数据表结构
- 帖子数据包含：ID、作者ID、标题、内容、分类、发布时间、点赞数
- 评论数据包含：ID、帖子ID、作者ID、内容、发布时间
- 封装 `CommunityService` 管理帖子发布、查询、删除逻辑

### 5. 拼团排行榜与成就系统

**功能描述**：展示各类拼团排行榜，用户通过参与拼团解锁成就徽章，增加游戏化体验。

**交互实现**：

- 新增「排行榜」页面，展示多个榜单标签
- 榜单类型：开团达人榜（开团次数）、参团活跃榜（参团次数）、省钱高手榜（节省金额）
- 个人中心新增「我的成就」页面，展示已解锁和未解锁的成就
- 成就类型：首次开团、参团10次、节省100元、连续7天登录等
- 成就解锁时页面显示动画提示

**技术实现**：

- 新增 `achievements` 和 `user_achievements` 数据表
- 封装 `RankingService` 计算和排序排行榜数据
- 封装 `AchievementService` 检查成就解锁条件
- 使用 CSS 动画实现成就解锁特效

### 6. 智能拼团推荐系统

**功能描述**：根据用户的浏览历史、参团记录、收藏商品，智能推荐可能感兴趣的拼团活动。

**交互实现**：

- 首页新增「为你推荐」区块，展示推荐商品
- 商品详情页底部展示「猜你喜欢」相关商品
- 个人中心展示推荐偏好设置，支持开启/关闭推荐
- 推荐结果展示推荐理由（如：根据您的浏览记录推荐）
- 支持「不感兴趣」反馈，优化后续推荐

**技术实现**：

- 基于用户行为数据（浏览、收藏、参团）构建简单推荐算法
- 使用协同过滤思路：找到相似用户，推荐其喜欢的商品
- 封装 `RecommendationService` 处理推荐逻辑
- 推荐结果缓存，避免频繁计算

***

## 可迭代功能模块（现有功能增强）

### 1. 商品详情页增强

**当前状态**：仅展示基础商品信息和操作按钮

**迭代方向**：

- 新增商品图片轮播展示区域（支持多张图片切换）
- 添加商品规格选择功能（如：大小、颜色、重量等）
- 展示商品销量数据和成团成功率统计
- 增加「商品问答」区域，用户可提问，团长或其他用户可回答
- 优化库存展示，低库存时显示「仅剩X件」紧迫感提示

### 2. 订单管理功能增强

**当前状态**：仅支持查看订单列表和基础筛选

**迭代方向**：

- 订单列表支持按时间范围筛选（今天/本周/本月/自定义）
- 新增订单搜索功能，支持按商品名称、订单号搜索
- 订单详情页展示完整时间轴（下单→成团→提货）
- 支持订单取消功能（拼团成功前可申请取消）
- 订单导出功能，支持导出为 CSV 格式本地保存

### 3. 核销提货流程优化

**当前状态**：仅支持手动输入提货码核销

**迭代方向**：

- 新增核销历史记录页面，展示今日/本周核销统计
- 支持批量核销功能，一次输入多个提货码
- 核销页面展示团员订单详情（商品规格、数量）
- 核销成功后生成电子回执，支持打印或保存
- 新增核销异常处理（如：重复核销、无效码提示优化）

### 4. 用户认证与安全增强

**当前状态**：仅支持基础的用户名密码登录

**迭代方向**：

- 登录页面新增验证码功能，防止暴力破解
- 支持密码强度检测，弱密码提示修改
- 新增登录日志功能，记录最近登录时间和IP
- 支持账号锁定机制，连续5次登录失败锁定30分钟
- 密码找回功能，通过安全问题验证身份后重置密码

### 5. 首页与商品展示优化

**当前状态**：固定展示6个初始商品，无个性化展示

**迭代方向**：

- 首页新增轮播 banner 区域，展示活动推广
- 商品卡片展示销量和评分信息
- 新增「新品上架」「热门拼团」快捷入口
- 商品列表支持瀑布流布局和网格布局切换
- 无搜索结果时展示推荐商品和搜索建议

***

## 代码理解与工程化建议

### 建议一：代码理解 - 数据流与业务逻辑梳理

**现状分析**：
当前代码中数据流较为分散，业务逻辑分布在 `MockAPI`、`GroupBuyService` 和 UI 事件处理函数中。理解代码需要在这三者之间频繁跳转，且缺乏清晰的调用链路说明。

**理解建议**：

1. **绘制数据流图**
   ```
   用户操作 → UI事件 → GroupBuyService → MockAPI → LocalCache
                ↓            ↓              ↓
            更新UI ← 返回结果 ← 业务处理 ← 数据读写
   ```
   建议绘制完整的调用链路图，标注每个环节的数据格式和状态变更。
2. **核心业务流程梳理**
   - **开团流程**：验证登录→检查库存→扣减库存→创建拼团→创建订单→更新UI
   - **参团流程**：验证登录→检查拼团状态→检查是否已参团→扣减库存→加入拼团→创建订单→更新UI
   - **核销流程**：输入提货码→验证有效性→标记已使用→更新订单状态→显示成功信息
3. **关键数据结构理解**
   ```javascript
   // 理解各表之间的关系
   orders.productId → products.id  // 订单关联商品
   orders.groupId → groups.id      // 订单关联拼团
   groups.leaderId → users.id      // 拼团关联团长
   pickup_codes.orderId → orders.id // 提货码关联订单
   ```
4. **状态转换理解**
   重点关注 `orders.status` 和 `groups.status` 的状态转换规则：
   - `pending` → `success`：拼团成功条件达成
   - `pending` → `failed`：拼团超时且人数不足
   - `success` → `picked_up`：提货码核销完成

### 建议二：代码理解 - 模块职责边界划分

**现状分析**：
当前 `script.js` 中各模块职责边界模糊，`Utils` 中混入了业务相关函数，`GroupBuyService` 既处理业务逻辑又直接操作 DOM。

**理解建议**：

1. **明确分层职责**
   | 层级         | 职责               | 当前问题           |
   | ---------- | ---------------- | -------------- |
   | Utils      | 纯工具函数，无业务逻辑      | 目前职责清晰         |
   | LocalCache | 本地存储读写封装         | 目前职责清晰         |
   | MockAPI    | 模拟后端接口，处理数据 CRUD | 混入了业务判断逻辑      |
   | Service    | 业务逻辑编排，状态管理      | 直接操作 DOM，职责过重  |
   | UI         | 渲染和事件绑定          | 与 Service 耦合严重 |
2. **识别耦合点**
   - `GroupBuyService.init()` 中直接调用 `UI.updateHeader()`
   - `MockAPI` 中直接操作 `LocalCache`
   - UI 事件处理函数直接调用 `MockAPI`
3. **理解建议**
   阅读代码时关注以下问题：
   - 数据在哪里产生？（创建逻辑）
   - 数据在哪里变更？（更新逻辑）
   - 数据在哪里消费？（渲染逻辑）
   - 错误在哪里处理？（异常逻辑）

### 建议三：代码重构 - 模块化架构拆分

**现状分析**：
所有代码集中在单个 `script.js` 文件（约2200行），模块间耦合度高，难以维护和测试。

**重构方案**：

1. **目录结构重构**
   ```
   src/
   ├── core/
   │   ├── utils.js          # 工具函数（纯函数，无副作用）
   │   ├── storage.js        # LocalStorage 封装
   │   └── constants.js      # 常量定义（状态枚举、配置项）
   ├── api/
   │   └── mockApi.js        # Mock API 实现
   ├── services/
   │   ├── authService.js    # 认证相关逻辑
   │   ├── productService.js # 商品相关逻辑
   │   ├── groupService.js   # 拼团相关逻辑
   │   └── orderService.js   # 订单相关逻辑
   ├── components/
   │   ├── modal.js          # 弹窗组件
   │   ├── productCard.js    # 商品卡片
   │   └── orderCard.js      # 订单卡片
   ├── pages/
   │   ├── home.js           # 首页逻辑
   │   ├── myOrders.js       # 我的拼团页
   │   └── leader.js         # 团长端页面
   ├── app.js                # 应用入口，初始化
   └── main.js               # 启动脚本
   ```
2. **模块导出规范**
   ```javascript
   // core/utils.js
   export const generateId = () => {...};
   export const formatPrice = (price) => {...};

   // services/productService.js
   import { generateId } from '../core/utils.js';
   import { mockApi } from '../api/mockApi.js';

   export class ProductService {
     async create(productData) {
       // 业务逻辑
     }
   }
   ```
3. **重构步骤建议**
   - 第一步：提取 `core` 层，将纯工具函数独立
   - 第二步：拆分 `services` 层，按业务领域划分
   - 第三步：提取 `components` 层，将可复用 UI 逻辑封装
   - 第四步：拆分 `pages` 层，按页面组织代码
   - 第五步：引入模块打包工具（如 Vite）

### 建议四：代码重构 - 状态管理优化

**现状分析**：
状态分散在 `localStorage` 和全局变量中，状态变更后通过手动调用渲染函数更新 UI，容易出现数据不一致。

**重构方案**：

1. **实现集中式状态管理**
   ```javascript
   // core/store.js
   export class Store {
     constructor(initialState = {}) {
       this.state = initialState;
       this.listeners = new Map();
       this.loadFromStorage();
     }
     
     getState(path) {
       if (!path) return this.state;
       return path.split('.').reduce((obj, key) => obj?.[key], this.state);
     }
     
     setState(updater) {
       const newState = typeof updater === 'function' 
         ? updater(this.state) 
         : {...this.state, ...updater};
       
       if (newState !== this.state) {
         this.state = newState;
         this.persistToStorage();
         this.notify();
       }
     }
     
     subscribe(key, callback) {
       if (!this.listeners.has(key)) {
         this.listeners.set(key, new Set());
       }
       this.listeners.get(key).add(callback);
       return () => this.listeners.get(key).delete(callback);
     }
     
     notify() {
       this.listeners.forEach((callbacks) => {
         callbacks.forEach(cb => cb(this.state));
       });
     }
   }
   ```
2. **定义状态结构**
   ```javascript
   const initialState = {
     auth: {
       currentUser: null,
       isLoggedIn: false
     },
     products: {
       list: [],
       currentCategory: 'all',
       searchKeyword: ''
     },
     orders: {
       list: [],
       filterStatus: 'all'
     },
     ui: {
       currentTab: 'home',
       loading: false,
       toast: null
     }
   };
   ```
3. **使用订阅模式解耦**
   ```javascript
   // 在 UI 组件中订阅状态变化
   store.subscribe('auth', (state) => {
     updateHeader(state.auth.currentUser);
   });

   store.subscribe('products', (state) => {
     renderProductList(state.products.list);
   });
   ```

### 建议五：代码测试 - 单元测试策略

**现状分析**：
项目无任何测试代码，功能验证依赖人工测试，回归成本高。

**测试方案**：

1. **测试框架选择**
   使用 Jest 作为测试框架，配置简单，支持异步测试和 Mock。
2. **Service 层单元测试**
   ```javascript
   // services/__tests__/groupService.test.js
   import { GroupService } from '../groupService.js';
   import { mockApi } from '../../api/mockApi.js';

   describe('GroupService', () => {
     let service;
     
     beforeEach(() => {
       localStorage.clear();
       service = new GroupService(mockApi);
     });
     
     describe('createGroup', () => {
       test('should create group successfully when stock is sufficient', async () => {
         // 准备测试数据
         const user = { id: 'user_1', name: '张三' };
         const product = { id: 'prod_1', stock: 10, minPeople: 2 };
         
         // 执行测试
         const result = await service.createGroup(user, product);
         
         // 验证结果
         expect(result.success).toBe(true);
         expect(result.data.leaderId).toBe(user.id);
         expect(result.data.currentPeople).toBe(1);
       });
       
       test('should fail when stock is insufficient', async () => {
         const user = { id: 'user_1', name: '张三' };
         const product = { id: 'prod_1', stock: 0 };
         
         const result = await service.createGroup(user, product);
         
         expect(result.success).toBe(false);
         expect(result.message).toContain('库存');
       });
     });
     
     describe('joinGroup', () => {
       test('should not allow duplicate join', async () => {
         // 测试重复参团场景
       });
       
       test('should not allow join when group is full', async () => {
         // 测试人数已满场景
       });
     });
   });
   ```
3. **工具函数测试**
   ```javascript
   // core/__tests__/utils.test.js
   import { formatPrice, formatCountdown, generateId } from '../utils.js';

   describe('Utils', () => {
     describe('formatPrice', () => {
       test('should format number to 2 decimal places', () => {
         expect(formatPrice(10)).toBe('10.00');
         expect(formatPrice(10.5)).toBe('10.50');
         expect(formatPrice(10.555)).toBe('10.56');
       });
     });
     
     describe('formatCountdown', () => {
       test('should return correct countdown string', () => {
         const endTime = Date.now() + 3661000; // 1小时1分1秒后
         const result = formatCountdown(endTime);
         expect(result).toContain('小时');
         expect(result).toContain('分');
       });
       
       test('should return "已结束" when time is up', () => {
         const endTime = Date.now() - 1000;
         expect(formatCountdown(endTime)).toBe('已结束');
       });
     });
   });
   ```
4. **测试覆盖率目标**
   - Utils 工具函数：≥ 90%
   - Service 业务逻辑：≥ 80%
   - MockAPI 数据操作：≥ 70%

### 建议六：代码测试 - 集成测试与 E2E 测试

**现状分析**：
缺少端到端测试，无法验证完整业务流程。

**测试方案**：

1. **集成测试**
   ```javascript
   // tests/integration/groupBuyFlow.test.js
   describe('Group Buy Complete Flow', () => {
     test('user can create group, another user joins, and leader verifies pickup', async () => {
       // 1. 用户A登录并开团
       const userA = await authService.login('zhangsan', '123456');
       const product = await productService.getById('prod_1');
       const group = await groupService.createGroup(userA, product);
       
       // 2. 验证库存扣减
       const updatedProduct = await productService.getById('prod_1');
       expect(updatedProduct.stock).toBe(product.stock - 1);
       
       // 3. 用户B登录并参团
       const userB = await authService.login('lisi', '123456');
       await groupService.joinGroup(group.id, userB);
       
       // 4. 模拟拼团成功（达到人数）
       await groupService.completeGroup(group.id);
       
       // 5. 验证订单生成提货码
       const order = await orderService.getByUserAndGroup(userA.id, group.id);
       expect(order.pickupCode).toBeTruthy();
       
       // 6. 团长核销提货码
       const verifyResult = await orderService.verifyPickupCode(order.pickupCode);
       expect(verifyResult.success).toBe(true);
     });
   });
   ```
2. **E2E 测试（使用 Playwright）**
   ```javascript
   // e2e/groupBuy.spec.js
   const { test, expect } = require('@playwright/test');

   test.describe('Group Buy E2E', () => {
     test('complete group buy process', async ({ page }) => {
       // 访问首页
       await page.goto('http://localhost:8080');
       
       // 登录
       await page.click('#login-btn');
       await page.fill('#login-username', 'zhangsan');
       await page.fill('#login-password', '123456');
       await page.click('#login-form .submit-btn');
       
       // 验证登录成功
       await expect(page.locator('#current-user-name')).toContainText('zhangsan');
       
       // 点击第一个商品
       await page.click('.product-card:first-child');
       
       // 验证商品详情页打开
       await expect(page.locator('.product-modal')).toBeVisible();
       
       // 开团
       await page.click('#create-group-btn');
       
       // 验证开团成功提示
       await expect(page.locator('.toast')).toContainText('开团成功');
       
       // 关闭弹窗
       await page.click('.modal-close');
       
       // 进入我的拼团页面
       await page.click('[data-tab="my-orders"]');
       
       // 验证订单存在
       await expect(page.locator('.order-card')).toHaveCount(1);
     });
   });
   ```
3. **测试数据管理**
   ```javascript
   // tests/fixtures/testData.js
   export const testUsers = {
     user: { id: 'user_1', username: 'testuser', password: '123456', role: 'user' },
     leader: { id: 'user_2', username: 'testleader', password: '123456', role: 'leader' }
   };

   export const testProducts = {
     apple: { id: 'prod_1', name: '苹果', stock: 100, minPeople: 2, maxPeople: 10 }
   };

   // 测试前初始化数据
   export function setupTestData() {
     localStorage.clear();
     localStorage.setItem('group_buy_users', JSON.stringify([testUsers.user, testUsers.leader]));
     localStorage.setItem('group_buy_products', JSON.stringify([testProducts.apple]));
   }
   ```

### 建议七：代码工程化 - 开发工具链配置

**现状分析**：
项目使用原生技术栈，缺少代码规范约束和自动化工具。

**工程化方案**：

1. **代码规范工具配置**
   ```javascript
   // .eslintrc.js
   module.exports = {
     env: {
       browser: true,
       es2021: true,
       jest: true
     },
     extends: ['eslint:recommended'],
     parserOptions: {
       ecmaVersion: 'latest',
       sourceType: 'module'
     },
     rules: {
       'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
       'no-console': ['warn', { allow: ['error'] }],
       'prefer-const': 'error',
       'eqeqeq': ['error', 'always'],
       'curly': ['error', 'all'],
       'no-var': 'error'
     }
   };
   ```
   ```json
   // .prettierrc
   {
     "semi": true,
     "singleQuote": true,
     "tabWidth": 2,
     "trailingComma": "es5",
     "printWidth": 100
   }
   ```
2. **Git 提交规范**
   ```bash
   # 使用 commitlint 规范提交信息
   # 格式: type(scope): subject

   feat(auth): 添加用户注册功能
   fix(group): 修复拼团倒计时显示错误
   docs(readme): 更新使用说明
   refactor(service): 重构订单服务
   test(utils): 添加工具函数测试
   style(css): 优化商品卡片样式
   chore(deps): 更新依赖版本
   ```
3. **构建工具配置（Vite）**
   ```javascript
   // vite.config.js
   import { defineConfig } from 'vite';
   import { resolve } from 'path';

   export default defineConfig({
     root: './src',
     build: {
       outDir: '../dist',
       rollupOptions: {
         input: {
           main: resolve(__dirname, 'src/index.html')
         }
       }
     },
     server: {
       port: 8080,
       open: true
     },
     test: {
       globals: true,
       environment: 'jsdom',
       setupFiles: ['./tests/setup.js']
     }
   });
   ```
4. **package.json 脚本配置**
   ```json
   {
     "scripts": {
       "dev": "vite",
       "build": "vite build",
       "preview": "vite preview",
       "test": "jest",
       "test:watch": "jest --watch",
       "test:coverage": "jest --coverage",
       "lint": "eslint src/**/*.js",
       "lint:fix": "eslint src/**/*.js --fix",
       "format": "prettier --write src/**/*.js"
     }
   }
   ```

### 建议八：代码工程化 - CI/CD 与自动化工作流

**现状分析**：
缺少自动化流程，代码质量依赖人工检查。

**工程化方案**：

1. **GitHub Actions CI 配置**
   ```yaml
   # .github/workflows/ci.yml
   name: CI

   on:
     push:
       branches: [main, develop]
     pull_request:
       branches: [main]

   jobs:
     lint:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-node@v3
           with:
             node-version: '18'
         - run: npm ci
         - run: npm run lint
     
     test:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-node@v3
           with:
             node-version: '18'
         - run: npm ci
         - run: npm run test:coverage
         - uses: codecov/codecov-action@v3
           with:
             files: ./coverage/lcov.info
   ```
2. **Husky + lint-staged 预提交检查**
   ```json
   // package.json
   {
     "husky": {
       "hooks": {
         "pre-commit": "lint-staged",
         "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
       }
     },
     "lint-staged": {
       "*.js": ["eslint --fix", "prettier --write", "git add"]
     }
   }
   ```
3. **版本发布自动化**
   ```yaml
   # .github/workflows/release.yml
   name: Release

   on:
     push:
       tags:
         - 'v*'

   jobs:
     release:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-node@v3
           with:
             node-version: '18'
         - run: npm ci
         - run: npm run build
         - name: Create Release
           uses: actions/create-release@v1
           env:
             GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
           with:
             tag_name: ${{ github.ref }}
             release_name: Release ${{ github.ref }}
   ```
4. **开发规范文档**
   ```markdown
   # CONTRIBUTING.md

   ## 开发流程
   1. 从 main 分支创建功能分支：`git checkout -b feat/xxx`
   2. 开发完成后运行测试：`npm run test`
   3. 提交前运行代码检查：`npm run lint`
   4. 提交代码，遵循提交规范
   5. 创建 Pull Request 到 develop 分支
   6. Code Review 通过后合并

   ## 代码规范
   - 使用 ES6+ 语法
   - 函数命名使用 camelCase
   - 常量命名使用 UPPER_SNAKE_CASE
   - 类命名使用 PascalCase
   - 每个函数不超过 50 行
   - 每个文件不超过 300 行
   ```

