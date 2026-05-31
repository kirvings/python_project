## 1. Architecture Design
```mermaid
flowchart TB
    subgraph Frontend
        A[React Components] --> B[React Router]
        B --> C[State Management]
        C --> D[API Calls]
    end
    subgraph Backend
        E[Express Server] --> F[Application Routes]
        F --> G[Application Controller]
        G --> H[Application Service]
        H --> I[Database]
    end
    Frontend --> Backend
```

## 2. Technology Description
- Frontend: React@18 + TypeScript + tailwindcss@3 + vite@6
- Initialization Tool: vite-init
- Backend: Express@4 + TypeScript
- Database: SQLite (轻量级，适合应用列表存储)
- Icons: lucide-react

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | 首页，展示AI应用广场主界面 |
| /app/:id | 应用详情页 |

## 4. API Definitions
### 4.1 Application Schema
```typescript
interface Application {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  usageCount: number;
  url: string;
  tags: string[];
  createdAt: Date;
}
```

### 4.2 API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/applications | 获取所有应用列表 |
| GET | /api/applications/:id | 获取单个应用详情 |
| GET | /api/applications?category=:category | 按分类筛选应用 |
| GET | /api/applications/search?q=:query | 搜索应用 |
| GET | /api/categories | 获取所有分类列表 |

## 5. Server Architecture Diagram
```mermaid
flowchart LR
    A[Controller] --> B[Service]
    B --> C[Repository]
    C --> D[(SQLite)]
```

## 6. Data Model
### 6.1 Data Model Definition
```mermaid
erDiagram
    APPLICATIONS {
        string id PK
        string name
        string description
        string icon
        string category
        number usageCount
        string url
        string tags
        datetime createdAt
    }
    CATEGORIES {
        string id PK
        string name
        string icon
    }
```

### 6.2 Data Definition Language
```sql
CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT NOT NULL
);

CREATE TABLE applications (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    category TEXT NOT NULL,
    usage_count INTEGER DEFAULT 0,
    url TEXT NOT NULL,
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category) REFERENCES categories(id)
);
```