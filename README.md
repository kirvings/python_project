# 佛税智汇 - AI应用广场

## 项目定位

佛山市税务局的智能应用入口平台，为税务人员提供统一的AI工具入口。用于展示、管理和快速访问各类税务AI应用，支持分类筛选、搜索、使用统计、用户认证等功能。

---

## 技术架构

### 前端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18 | UI框架 |
| TypeScript | 5.8 | 类型系统 |
| Vite | 6 | 构建工具 |
| TailwindCSS | 3 | 样式系统 |
| react-router-dom | 7 | 路由管理 |
| zustand | 5 | 状态管理（认证） |
| lucide-react | 0.511 | 图标库 |
| clsx + tailwind-merge | - | 样式工具 |

### 后端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Express | 4 | Web框架 |
| TypeScript | 5.8 | 类型系统 |
| MySQL | 8.4 | 关系数据库 |
| tsx | - | 热更新运行时 |
| JWT | - | 认证令牌 |

### 状态管理策略

- **认证状态**: 使用 zustand 管理全局认证状态，token 存储在 localStorage
- **页面状态**: 使用 React `useState` + `useMemo` 管理筛选和搜索状态
- **组件通信**: 通过 props 和回调函数传递数据

### 关键设计模式

- **API封装**: 所有后端请求集中在 `src/lib/api.ts`，统一处理认证头和错误
- **类型共享**: 前后端共享类型定义在 `src/types/index.ts`
- **失败回退**: API请求失败时自动回退到 `mockData.ts` 的静态数据
- **内存缓存**: 后端实现5秒TTL的内存缓存机制
- **JSON字段**: 数据库中的 tags 和 features 字段以 JSON 格式存储，读写时手动 parse/stringify

---

## 路由结构

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | Home | 首页（应用广场） |
| `/login` | Login | 用户登录页 |
| `/app/:id` | AppProxy | iframe代理页，嵌入子应用 |

### 请求代理

Vite开发服务器配置了API代理，将 `/api` 请求转发到后端的 `localhost:3001`

---

## 核心功能模块

### 1. 应用展示
- **卡片式布局**: 响应式网格布局，适配桌面端（4列）、平板（2列）、移动端（1列）
- **分类筛选**: 支持按税务申报、数据分析、智能咨询、风险评估分类查看
- **搜索功能**: 支持应用名称、描述、标签的关键词搜索
- **详情查看**: 点击应用卡片弹出详情模态框
- **评分系统**: 用户可对应用进行评分，显示平均评分

### 2. 用户认证
- **JWT认证**: 基于JWT的用户登录认证系统
- **角色区分**: 管理员（admin）和普通用户（user）两种角色
- **权限控制**: 管理员可访问管理面板，普通用户只能查看和使用应用
- **会话保持**: token存储在localStorage，刷新页面自动恢复登录状态

### 3. 应用管理（管理员）
- **添加应用**: 通过管理面板或API添加新应用
- **编辑应用**: 修改应用名称、描述、URL、图标、分类等信息
- **删除应用**: 删除不再使用的应用
- **分类管理**: 创建、编辑、删除分类，自动更新分类计数

### 4. 数据统计
- **应用总数**: 实时统计已配置的应用数量
- **活跃用户**: 30天内有使用行为的用户数
- **使用次数**: 累计使用次数
- **Token数**: API调用消耗的Token总数
- **满意度**: 用户满意度评分

### 5. 使用记录
- 每次点击"使用"按钮自动记录使用行为
- 支持用户ID追踪
- 记录使用时间戳

### 6. 应用代理
- 通过iframe在新窗口中嵌入子应用
- 从API加载应用的URL配置
- 支持跨域访问

### 7. 公告系统
- 管理员可发布、删除公告
- 用户可查看公告列表
- 支持未读公告提醒（小红点）
- 标记已读功能

---

## 数据库设计

### 数据表概览

| 表名 | 说明 | 关键字段 |
|------|------|----------|
| applications | 应用信息 | id, name, category, url, tags, features |
| categories | 分类信息 | id, name, icon, count |
| usageRecords | 使用记录 | id, appId, userId, timestamp |
| users | 用户信息 | id, username, password, role, displayName |
| announcements | 公告信息 | id, title, content, publisherName, createdAt |

### applications 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(50) | 主键 |
| name | VARCHAR(100) | 应用名称 |
| description | TEXT | 应用描述 |
| icon | VARCHAR(50) | 图标名称（Lucide图标） |
| category | VARCHAR(50) | 分类ID |
| categoryName | VARCHAR(50) | 分类名称 |
| usageCount | INT | 使用次数 |
| url | VARCHAR(255) | 跳转URL |
| tags | JSON | 标签数组 |
| createdAt | DATE | 创建日期 |
| features | JSON | 功能特性数组 |
| rating | DECIMAL | 平均评分 |
| sortOrder | INT | 排序权重 |

### categories 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(50) | 主键 |
| name | VARCHAR(50) | 分类名称 |
| icon | VARCHAR(50) | 图标名称 |
| count | INT | 应用数量 |

### usageRecords 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(50) | 主键 |
| appId | VARCHAR(50) | 应用ID |
| userId | VARCHAR(50) | 用户ID |
| timestamp | DATETIME | 使用时间 |

---

## 应用分类

| 分类ID | 分类名称 | 图标 | 说明 |
|--------|----------|------|------|
| all | 全部应用 | Grid3X3 | 所有应用 |
| tax | 税务申报 | FileText | 税务申报类应用 |
| analysis | 数据分析 | BarChart3 | 数据分析类应用 |
| consult | 智能咨询 | MessageSquare | 智能咨询类应用 |
| audit | 风险评估 | ShieldAlert | 风险评估类应用 |

---

## 项目结构

```
ai_market/
├── src/                        # 前端源码
│   ├── components/            # React组件
│   │   ├── AppCard.tsx        # 应用卡片组件
│   │   ├── AppDetailModal.tsx # 应用详情弹窗
│   │   ├── AdminPanel.tsx     # 管理面板
│   │   ├── CategoryNav.tsx    # 分类导航
│   │   ├── Header.tsx         # 顶部导航
│   │   ├── HeroSection.tsx    # 顶部横幅
│   │   ├── StatsCard.tsx      # 统计卡片
│   │   ├── NotificationBell.tsx # 通知铃铛
│   │   ├── Empty.tsx          # 空状态组件
│   │   └── IconComponent.tsx  # 图标组件
│   ├── pages/                 # 页面组件
│   │   ├── Home.tsx           # 首页（应用广场）
│   │   ├── Login.tsx          # 登录页
│   │   └── AppProxy.tsx       # iframe代理页
│   ├── contexts/              # React Context
│   │   └── AuthContext.tsx    # 认证上下文（zustand）
│   ├── hooks/                 # 自定义Hooks
│   │   └── useTheme.ts        # 主题Hook
│   ├── lib/                   # 工具库
│   │   ├── api.ts             # API调用封装
│   │   └── utils.ts           # 通用工具函数
│   ├── types/                 # TypeScript类型定义
│   │   └── index.ts           # 类型定义（Application, Category, User, Announcement）
│   └── data/                  # 本地数据
│       └── mockData.ts        # Mock数据（API失败时回退）
├── api/                       # 后端源码
│   ├── src/
│   │   ├── database/          # 数据库层
│   │   │   ├── mysql.ts       # MySQL连接池实现
│   │   │   └── index.ts       # 导出和初始化
│   │   ├── middleware/        # 中间件
│   │   │   └── auth.ts        # JWT认证中间件
│   │   ├── routes/            # API路由
│   │   │   ├── auth.ts        # 认证路由
│   │   │   ├── applications.ts # 应用CRUD
│   │   │   ├── categories.ts  # 分类CRUD
│   │   │   ├── statistics.ts  # 统计路由
│   │   │   └── announcements.ts # 公告路由
│   │   ├── types/             # 类型定义
│   │   │   └── index.ts
│   │   └── index.ts           # 入口文件
│   └── .env                   # 环境变量
├── public/                    # 静态资源
├── vite.config.ts            # Vite配置
└── package.json              # 项目配置
```

---

## API接口

### 认证接口

#### POST /api/auth/login
用户登录

**请求体：**
```json
{
  "username": "用户名",
  "password": "密码"
}
```

**响应：**
```json
{
  "token": "JWT令牌",
  "user": {
    "id": "用户ID",
    "username": "用户名",
    "role": "user|admin",
    "displayName": "显示名称"
  }
}
```

#### GET /api/auth/me
获取当前用户信息

**请求头：**
```
Authorization: Bearer <token>
```

---

### 应用管理

#### GET /api/applications
获取应用列表

**查询参数：**
- `category`: 分类筛选（可选）
- `q`: 搜索关键词（可选）

**响应示例：**
```json
[
  {
    "id": "consult-mpc8yb70",
    "name": "智能税务助手",
    "description": "基于AI技术的智能税务咨询平台",
    "icon": "Bot",
    "category": "consult",
    "categoryName": "智能咨询",
    "usageCount": 0,
    "url": "http://localhost:7001/",
    "tags": ["AI助手", "智能咨询"],
    "createdAt": "2026-05-18",
    "features": ["智能问答", "政策解读"]
  }
]
```

#### GET /api/applications/:id
获取单个应用详情

#### POST /api/applications
添加新应用 **[需要管理员权限]**

**请求体：**
```json
{
  "name": "应用名称",
  "description": "应用描述",
  "icon": "FileText",
  "category": "tax",
  "categoryName": "税务申报",
  "url": "/app/url",
  "tags": ["标签1", "标签2"],
  "features": ["功能1", "功能2"]
}
```

#### PUT /api/applications/:id
更新应用信息 **[需要管理员权限]**

#### DELETE /api/applications/:id
删除应用 **[需要管理员权限]**

#### POST /api/applications/:id/usage
记录使用次数 **[需要登录]**

**请求体：**
```json
{
  "userId": "用户ID"
}
```

#### POST /api/applications/:id/rating
对应用评分 **[需要登录]**

**请求体：**
```json
{
  "rating": 5
}
```

---

### 分类管理

#### GET /api/categories
获取分类列表

**响应示例：**
```json
[
  {
    "id": "all",
    "name": "全部应用",
    "icon": "Grid3X3",
    "count": 15
  }
]
```

#### POST /api/categories
添加分类 **[需要管理员权限]**

#### PUT /api/categories/:id
更新分类 **[需要管理员权限]**

#### DELETE /api/categories/:id
删除分类 **[需要管理员权限]**

---

### 统计数据

#### GET /api/statistics
获取统计数据

**响应示例：**
```json
{
  "totalApps": 15,
  "activeUsers": 32000,
  "totalUsages": 1280000,
  "tokenCount": 192000000,
  "satisfaction": 98
}
```

---

### 公告管理

#### GET /api/announcements
获取公告列表

#### GET /api/announcements/unread-count
获取未读公告数量

#### POST /api/announcements
发布公告 **[需要管理员权限]**

#### DELETE /api/announcements/:id
删除公告 **[需要管理员权限]**

#### POST /api/announcements/:id/read
标记公告已读

---

### 健康检查

#### GET /api/health
服务器健康检查

**响应：**
```json
{
  "status": "ok",
  "timestamp": "2026-05-30T10:00:00.000Z"
}
```

---

## 配置新应用

### 方法一：通过管理面板（推荐）
1. 访问 http://localhost:5173
2. 登录管理员账号
3. 点击顶部导航栏"管理应用"按钮
4. 点击"添加应用"
5. 填写应用信息并提交

### 方法二：通过API
```bash
curl -X POST http://localhost:3001/api/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "应用名称",
    "description": "应用描述",
    "icon": "FileText",
    "category": "tax",
    "categoryName": "税务申报",
    "url": "/app/url",
    "tags": ["标签1", "标签2"],
    "features": ["功能1", "功能2"]
  }'
```

### 方法三：直接操作数据库
```sql
INSERT INTO applications (id, name, description, icon, category, categoryName, url, tags, features, createdAt, usageCount) 
VALUES (
  'tax-new-app',
  '应用名称',
  '应用描述',
  'FileText',
  'tax',
  '税务申报',
  '/app/url',
  JSON_ARRAY('标签1', '标签2'),
  JSON_ARRAY('功能1', '功能2'),
  '2026-05-30',
  0
);
```

---

## 数据流

### 加载流程

1. 应用启动时，`AuthInitializer` 组件调用 `checkAuth()` 检查认证状态
2. `Home` 组件的 `useEffect` 中并发请求：
   - `GET /api/applications` - 获取应用列表
   - `GET /api/categories` - 获取分类列表
   - `GET /api/statistics` - 获取统计数据
3. API请求成功 → 使用返回数据
4. API请求失败 → 回退到 `mockData.ts` 的静态数据

### 筛选流程

1. 用户切换分类或输入搜索关键词
2. 通过 `useMemo` 在前端计算筛选结果，不重新请求API
3. 筛选条件：分类匹配、名称/描述/标签包含搜索词

### 使用记录流程

1. 用户点击"使用"按钮
2. 前端调用 `POST /api/applications/:id/usage` 记录使用行为
3. 更新本地状态的使用计数
4. 在新窗口打开 `/app/:id` iframe代理页

### 管理操作流程

1. 管理员在 `AdminPanel` 中执行CRUD操作
2. 调用对应的API接口修改数据库
3. 更新本地state保持界面同步
4. 自动刷新分类计数

---

## 开发指南

### 安装依赖
```bash
# 安装前端依赖
pnpm install

# 安装后端依赖
cd api && pnpm install
```

### 启动开发服务器
```bash
# 启动前端（终端1）
pnpm run dev

# 启动后端（终端2）
cd api && pnpm run dev
```

### 环境变量配置
在 `api/` 目录下创建 `.env` 文件：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=ai_martket
```

### 数据库初始化
后端启动时会自动创建数据库和表结构。

### 可用命令

```bash
# 前端
pnpm run dev          # 启动开发服务器
pnpm run build        # 构建生产版本（tsc + vite）
pnpm run lint         # ESLint 检查
pnpm run check        # TypeScript 类型检查
pnpm run preview      # 预览构建产物

# 后端
cd api && pnpm run dev   # 启动后端服务
cd api && pnpm run build # 构建后端
```

---

## 常见问题

### 1. 页面不显示新添加的应用
- 检查浏览器Console是否有错误
- 尝试硬刷新（Cmd+Shift+R）
- 检查Network标签中 `/api/applications` 请求是否成功

### 2. 后端服务无法启动
- 检查MySQL是否正常运行：`mysql -u root -e "SELECT VERSION();"`
- 检查端口是否被占用：`lsof -i :3001`
- 查看后端日志获取详细错误信息

### 3. 前端无法连接后端
- 检查后端服务是否启动
- 检查 `vite.config.ts` 中的代理配置
- 查看浏览器Network标签中的请求状态

### 4. 添加应用后分类计数不正确
运行以下SQL更新分类计数：
```sql
UPDATE categories SET count = (
  SELECT COUNT(*) FROM applications WHERE category = categories.id
);
UPDATE categories SET count = (SELECT COUNT(*) FROM applications) WHERE id = 'all';
```

---

## 维护指南

### 数据备份
```bash
# 备份MySQL数据库
mysqldump -u root ai_martket > backup_$(date +%Y%m%d).sql
```

### 数据恢复
```bash
# 恢复数据库
mysql -u root ai_martket < backup_20260530.sql
```

### 日志查看
- 后端日志：终端输出
- 前端日志：浏览器Console
- MySQL日志：`/usr/local/var/mysql/`

---

## 技术支持

如有问题或建议，请联系开发团队。

---

**项目版本**: v1.0.0  
**最后更新**: 2026-05-30
