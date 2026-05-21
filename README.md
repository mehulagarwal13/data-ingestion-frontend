# DataFlow — Enterprise Data Pipeline Management Platform

A production-grade, enterprise-level frontend application for managing ETL/ELT data pipelines, built with React + TypeScript + TailwindCSS.

---

## 🚀 Tech Stack

| Technology | Purpose |
|---|---|
| **React 19 + TypeScript** | Core framework |
| **TailwindCSS v4** | Styling via `@tailwindcss/vite` plugin |
| **React Router DOM v7** | Client-side routing |
| **React Hook Form + Zod** | Form management & validation |
| **React Flow** | Visual pipeline builder canvas |
| **Zustand** | Global state management |
| **Recharts** | Analytics charts |
| **Framer Motion** | Animations & transitions |
| **Lucide React** | Icon library |
| **React Hot Toast** | Toast notifications |
| **date-fns** | Date formatting |
| **clsx + tailwind-merge** | Conditional class utilities |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # Shared UI component library (Button, Card, Input, Modal, Table...)
│   └── connectors/      # Dynamic form renderer for data connectors
├── configs/
│   └── connectors.ts    # JSON-driven connector schema definitions (source + target)
├── layouts/
│   ├── AppLayout.tsx    # Main layout with sidebar + header
│   ├── Sidebar.tsx      # Collapsible animated sidebar navigation
│   └── Header.tsx       # Top header with search and notifications
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── SignupPage.tsx
│   ├── DashboardPage.tsx       # Analytics dashboard with charts
│   ├── SourcesPage.tsx         # Source connector management
│   ├── TargetsPage.tsx         # Target connector management
│   ├── PipelinesPage.tsx       # Pipeline list and management
│   ├── PipelineBuilderPage.tsx # 5-step wizard + React Flow canvas
│   ├── ExecutionsPage.tsx      # Execution monitoring + log viewer
│   ├── LogsPage.tsx            # Real-time logs & monitoring
│   ├── UsersPage.tsx           # User management + role assignment
│   └── SettingsPage.tsx        # Platform settings
├── routes/
│   └── index.tsx        # Route definitions with auth guards
├── services/
│   └── mockData.ts      # All mock data (sources, targets, pipelines, logs, executions)
├── store/
│   └── index.ts         # Zustand stores (auth, source, target, pipeline, execution, log, user, UI)
├── types/
│   └── index.ts         # All TypeScript types and interfaces
└── utils/
    └── index.ts         # Utility functions (formatting, class names, status helpers)
```

---

## 🛠️ Setup & Running

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
cd "ui for pipelines"
npm install --legacy-peer-deps
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🔑 Demo Credentials

On the login page, credentials are pre-filled:

- **Email:** `alex.chen@company.com`
- **Password:** `password123`
- **Role:** Admin

---

## 📋 Features Overview

### 🔐 Authentication
- Login with email/password, show/hide password, Remember Me
- Signup with full validation (uppercase, number requirements)
- Route guards for protected pages
- Persisted auth state via Zustand + localStorage

### 📊 Dashboard
- **6 KPI stat cards:** Total Pipelines, Running, Failed, Sources, Targets, Success Rate
- **Area chart:** 7-day pipeline success rate
- **Donut chart:** Execution status breakdown
- **Bar chart:** Monthly pipeline activity (success vs failed)
- **Area chart:** Data processed today (hourly)
- Recent executions table with live status badges
- System health panel

### 🔌 Source Management
- Card grid view with connection status
- **Searchable connector picker** with category filtering
- **JSON-driven dynamic forms** — fields auto-generated from connector schemas
- 12 connector types: MySQL, PostgreSQL, MongoDB, Oracle, SQL Server, REST API, GraphQL, S3, Azure Blob, GCS, Kafka, RabbitMQ, CSV, Excel
- Test Connection (simulates async API call with loading/success/error states)
- CRUD: Add, Edit, Delete with confirmation dialogs
- Status indicators: connected, disconnected, testing, failed

### 🎯 Target Management
- Same architecture as Sources
- 8 target types: MySQL, PostgreSQL, Snowflake, BigQuery, Redshift, Elasticsearch, S3, Kafka

### 🔨 Pipeline Builder
- **5-step wizard:** Basic Info → Source → Transformations → Target → Schedule
- **React Flow visual canvas** with custom node types (Source/Transform/Target)
- Drag & drop node positioning
- Auto-generated edges between connected nodes
- Add transform nodes dynamically
- Save pipeline configuration

### ▶️ Executions Monitoring
- Real-time status table (Running, Success, Failed, Cancelled)
- **Retry** failed executions
- **Cancel** running executions
- **View Logs** modal with execution context and log entries

### 📜 Logs & Monitoring
- Severity filtering (INFO, WARN, ERROR, DEBUG, SUCCESS)
- Source filtering
- Full-text search
- **Live Feed** mode (auto-appends new logs every 3s)
- Expandable rows with JSON detail viewer
- Export button

### 👥 User Management
- User table with avatar, role badge, status toggle
- **Role assignment** (Admin, Engineer, Viewer) via dropdown
- **Status toggle** (active/inactive) per user
- Invite new user modal
- Role statistics overview cards

### ⚙️ Settings
- **General:** Organization name, timezone, date format, execution limits
- **Notifications:** Email alerts, failure notifications, Slack webhook
- **Security:** Two-factor auth, session timeout, API key management
- **Connections:** GitHub, Jira, PagerDuty, Datadog integration toggles
- **Appearance:** Color theme picker, compact mode, animation toggle

---

## 🎨 Design System

### Colors
- **Primary:** Blue (`#3b82f6`) to Purple (`#8b5cf6`) gradient
- **Background:** Deep navy (`#0a0e1a`, `#0f172a`)
- **Surface:** Slate glass cards with `backdrop-filter: blur`
- **Status:** Green (success), Blue (running), Yellow (pending), Red (failed), Gray (stopped)

### Components
All components are in `src/components/ui/index.tsx`:
- `Button` (primary, secondary, ghost, danger, success, outline)
- `Card`, `CardHeader`, `CardTitle`
- `Input`, `Textarea`, `Select`, `Toggle`
- `Modal`, `ConfirmDialog`
- `Table`, `Badge`, `StatCard`
- `Tabs`, `SearchInput`
- `Skeleton`, `SkeletonCard`, `EmptyState`, `Spinner`
- `SectionHeader`

---

## 🔌 Backend Integration

All data is currently served via mock services in `src/services/mockData.ts`.

To integrate real APIs:

1. Create `src/services/api.ts` with Axios instance
2. Replace store methods (e.g., `fetchSources()`) with real API calls
3. Update store types as needed
4. Handle real authentication tokens via Axios interceptors

Example:
```typescript
// src/services/api.ts
import axios from 'axios';

const api = axios.create({ baseURL: process.env.VITE_API_URL });

api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
```

---

## 📦 Connector Config System

Connectors are defined in `src/configs/connectors.ts` as JSON schemas:

```typescript
{
  mysql: {
    type: 'mysql',
    label: 'MySQL',
    category: 'database',
    icon: '🐬',
    fields: [
      { name: 'host', label: 'Host', type: 'text', required: true },
      { name: 'port', label: 'Port', type: 'number', defaultValue: 3306 },
      { name: 'ssl', label: 'Enable SSL', type: 'toggle' },
      // ...
    ]
  }
}
```

The `DynamicConnectorForm` component reads this schema and auto-renders the appropriate form fields. To add a new connector, simply add a new entry to the schema — no UI code changes needed.

---

## 📄 License

MIT License — Free for personal and commercial use.
