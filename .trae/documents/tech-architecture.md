## 1. 架构设计

```mermaid
flowchart TD
    A["浏览器"] --> B["React SPA 前端应用"]
    B --> C["状态管理层 (Zustand)"]
    C --> D["本地数据持久化 (localStorage)"]
    B --> E["UI 组件层"]
    E --> E1["页面组件"]
    E --> E2["通用组件"]
    E --> E3["业务组件"]
    B --> F["工具函数层"]
    F --> F1["日期时间处理"]
    F --> F2["冲突检测算法"]
    F --> F3["数据格式化"]
    F --> F4["统计分析"]
    
    style B fill:#1E40AF,color:#fff
    style C fill:#2563EB,color:#fff
    style D fill:#3B82F6,color:#fff
    style E fill:#0D9488,color:#fff
    style F fill:#0891B2,color:#fff
```

**架构说明**：
- 纯前端单页应用，无后端服务依赖
- 使用 localStorage 模拟数据库，实现数据持久化
- Zustand 进行全局状态管理，统一管理设备、预约、用户等状态
- 组件按职责分层，页面组件负责路由级别的页面组合，业务组件封装可复用的业务逻辑UI，通用组件提供基础UI元素
- 工具函数层抽离纯函数逻辑，便于单元测试和复用

## 2. 技术描述

### 核心技术栈
- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：Tailwind CSS 3
- **状态管理**：Zustand 4
- **路由管理**：React Router DOM 6
- **图标库**：Lucide React
- **图表库**：Recharts（用于数据统计可视化）
- **日期处理**：date-fns（轻量级日期时间处理库）

### 初始化方式
使用 `vite-init` 脚手架初始化 React + TypeScript 项目：
```bash
npm init vite-init@latest -y . "--" --template react-ts --force
```

### 依赖说明
| 依赖包 | 版本 | 用途 |
|--------|------|------|
| react | ^18.2.0 | 前端框架 |
| react-dom | ^18.2.0 | DOM 渲染 |
| react-router-dom | ^6.22.0 | 路由管理 |
| zustand | ^4.5.0 | 状态管理 |
| lucide-react | ^0.344.0 | 图标库 |
| recharts | ^2.12.0 | 图表可视化 |
| date-fns | ^3.3.0 | 日期时间处理 |
| tailwindcss | ^3.4.0 | CSS 框架 |
| typescript | ^5.3.0 | 类型系统 |

## 3. 路由定义

| 路由路径 | 页面组件 | 权限要求 | 功能描述 |
|----------|----------|----------|----------|
| `/` | 重定向到 `/devices` | - | 根路径重定向 |
| `/login` | Login | 所有用户 | 角色选择登录页 |
| `/devices` | DeviceList | 登录用户 | 设备列表展示 |
| `/devices/:id` | DeviceDetail | 登录用户 | 设备详情弹窗 |
| `/booking` | BookingCalendar | 登录用户 | 日历预约页面 |
| `/my-bookings` | MyBookings | 登录用户 | 我的预约列表 |
| `/admin` | AdminDashboard | 管理员 | 管理员控制台（重定向到设备管理） |
| `/admin/devices` | AdminDevices | 管理员 | 设备管理 |
| `/admin/settings` | AdminSettings | 管理员 | 规则设置 |
| `/admin/dates` | AdminDates | 管理员 | 日期管理 |
| `/admin/bookings` | AdminBookings | 管理员 | 预约管理 |
| `/admin/statistics` | AdminStatistics | 管理员 | 数据统计 |
| `*` | NotFound | - | 404 页面 |

## 4. 数据模型

### 4.1 数据模型ER图

```mermaid
erDiagram
    USER ||--o{ BOOKING : makes
    DEVICE ||--o{ BOOKING : "reserved by"
    DEVICE }o--|| DEVICE_TYPE : "belongs to"
    USER }o--|| DEPARTMENT : "belongs to"
    
    USER {
        string id PK
        string name
        string email
        string role
        string departmentId FK
        string avatar
    }
    
    DEPARTMENT {
        string id PK
        string name
    }
    
    DEVICE_TYPE {
        string id PK
        string name
        string icon
    }
    
    DEVICE {
        string id PK
        string name
        string typeId FK
        string image
        string location
        string description
        string usageInstructions
        number maxBorrowHours
        boolean isActive
        string[] tags
    }
    
    BOOKING {
        string id PK
        string deviceId FK
        string userId FK
        string departmentId FK
        Date startTime
        Date endTime
        string purpose
        string status
        Date createdAt
        Date returnedAt
        string cancelReason
    }
    
    UNAVAILABLE_DATE {
        string id PK
        Date date
        string reason
        string deviceId FK "optional, null means all devices"
        boolean isRecurring
    }
    
    SETTINGS {
        string id PK
        number maxBorrowHours
        number maxAdvanceDays
        number cancelBeforeHours
        number returnReminderMinutes
    }
```

### 4.2 核心数据结构定义

```typescript
// 用户角色
type UserRole = 'employee' | 'admin';

// 预约状态
type BookingStatus = 'pending' | 'active' | 'completed' | 'cancelled' | 'overdue';

// 设备状态
type DeviceStatus = 'available' | 'in-use' | 'maintenance' | 'unavailable';

// 用户
interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string;
  avatar: string;
}

// 部门
interface Department {
  id: string;
  name: string;
}

// 设备类型
interface DeviceType {
  id: string;
  name: string;
  icon: string;
}

// 设备
interface Device {
  id: string;
  name: string;
  typeId: string;
  image: string;
  location: string;
  description: string;
  usageInstructions: string;
  maxBorrowHours: number;
  isActive: boolean;
  tags: string[];
}

// 预约记录
interface Booking {
  id: string;
  deviceId: string;
  userId: string;
  departmentId: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: BookingStatus;
  createdAt: string;
  returnedAt?: string;
  cancelReason?: string;
}

// 不可预约日期
interface UnavailableDate {
  id: string;
  date: string;
  reason: string;
  deviceId?: string;
  isRecurring: boolean;
}

// 系统设置
interface Settings {
  maxBorrowHours: number;
  maxAdvanceDays: number;
  cancelBeforeHours: number;
  returnReminderMinutes: number;
}

// 冲突检测结果
interface ConflictResult {
  hasConflict: boolean;
  conflictingBookings: Booking[];
  unavailableDates: UnavailableDate[];
}

// 统计数据
interface DeviceStatistics {
  deviceId: string;
  deviceName: string;
  totalBookings: number;
  totalHours: number;
  utilizationRate: number;
}

interface DepartmentStatistics {
  departmentId: string;
  departmentName: string;
  totalBookings: number;
  totalHours: number;
}
```

### 4.3 Mock 初始数据

```typescript
// 部门数据
const departments: Department[] = [
  { id: 'dept-1', name: '技术研发部' },
  { id: 'dept-2', name: '产品设计部' },
  { id: 'dept-3', name: '市场运营部' },
  { id: 'dept-4', name: '人力资源部' },
  { id: 'dept-5', name: '财务部' },
];

// 设备类型
const deviceTypes: DeviceType[] = [
  { id: 'type-1', name: '投影仪', icon: 'projector' },
  { id: 'type-2', name: '摄像头', icon: 'camera' },
  { id: 'type-3', name: '录音笔', icon: 'mic' },
  { id: 'type-4', name: '会议平板', icon: 'monitor' },
  { id: 'type-5', name: '无线麦克风', icon: 'radio' },
];

// 用户数据
const users: User[] = [
  { id: 'user-1', name: '张三', email: 'zhangsan@company.com', role: 'employee', departmentId: 'dept-1', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan' },
  { id: 'user-2', name: '李四', email: 'lisi@company.com', role: 'employee', departmentId: 'dept-2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi' },
  { id: 'user-3', name: '王五', email: 'wangwu@company.com', role: 'employee', departmentId: 'dept-3', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu' },
  { id: 'admin-1', name: '管理员', email: 'admin@company.com', role: 'admin', departmentId: 'dept-4', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin' },
];

// 设备数据
const devices: Device[] = [
  { id: 'device-1', name: 'Epson 投影仪 Pro', typeId: 'type-1', image: '', location: 'A栋3层会议室A', description: '高清1080P投影仪，支持无线投屏', usageInstructions: '1. 连接电源 2. 按遥控器开机 3. 选择HDMI或无线投屏', maxBorrowHours: 8, isActive: true, tags: ['高清', '无线', '3D'] },
  { id: 'device-2', name: 'Logitech 摄像头 C930e', typeId: 'type-2', image: '', location: 'A栋3层设备柜', description: '1080P高清摄像头，自动对焦', usageInstructions: '1. USB连接电脑 2. 系统自动识别 3. 视频软件中选择设备', maxBorrowHours: 24, isActive: true, tags: ['高清', 'USB', '自动对焦'] },
  { id: 'device-3', name: 'Sony 录音笔 ICD-PX470', typeId: 'type-3', image: '', location: 'B栋2层前台', description: '4GB内存，支持MP3格式录音', usageInstructions: '1. 长按REC开始录音 2. 按STOP停止 3. USB连接电脑导出文件', maxBorrowHours: 48, isActive: true, tags: ['便携', '长续航'] },
  { id: 'device-4', name: '华为会议平板 IdeaHub', typeId: 'type-4', image: '', location: 'C栋1层大会议室', description: '65寸4K触控屏，内置摄像头麦克风', usageInstructions: '1. 触摸开机 2. 选择会议模式 3. 扫码投屏', maxBorrowHours: 4, isActive: true, tags: ['4K', '触控', '智能'] },
  { id: 'device-5', name: 'Shure 无线麦克风 BLX24', typeId: 'type-5', image: '', location: 'A栋3层设备柜', description: '专业级手持无线麦克风，50米传输距离', usageInstructions: '1. 安装电池 2. 打开接收器电源 3. 麦克风对准嘴巴使用', maxBorrowHours: 8, isActive: true, tags: ['专业', '无线', '远距'] },
];

// 系统设置
const defaultSettings: Settings = {
  maxBorrowHours: 24,
  maxAdvanceDays: 30,
  cancelBeforeHours: 2,
  returnReminderMinutes: 30,
};
```
