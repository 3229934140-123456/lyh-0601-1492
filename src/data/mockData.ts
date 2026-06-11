import type { Department, DeviceType, User, Device, Settings, Booking, UnavailableDate } from '@/types';

export const departments: Department[] = [
  { id: 'dept-1', name: '技术研发部' },
  { id: 'dept-2', name: '产品设计部' },
  { id: 'dept-3', name: '市场运营部' },
  { id: 'dept-4', name: '人力资源部' },
  { id: 'dept-5', name: '财务部' },
];

export const deviceTypes: DeviceType[] = [
  { id: 'type-1', name: '投影仪', icon: 'projector' },
  { id: 'type-2', name: '摄像头', icon: 'camera' },
  { id: 'type-3', name: '录音笔', icon: 'mic' },
  { id: 'type-4', name: '会议平板', icon: 'monitor' },
  { id: 'type-5', name: '无线麦克风', icon: 'radio' },
];

export const users: User[] = [
  { id: 'user-1', name: '张三', email: 'zhangsan@company.com', role: 'employee', departmentId: 'dept-1', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan' },
  { id: 'user-2', name: '李四', email: 'lisi@company.com', role: 'employee', departmentId: 'dept-2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi' },
  { id: 'user-3', name: '王五', email: 'wangwu@company.com', role: 'employee', departmentId: 'dept-3', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu' },
  { id: 'admin-1', name: '管理员', email: 'admin@company.com', role: 'admin', departmentId: 'dept-4', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin' },
];

const imagePrompt = (deviceType: string) => encodeURIComponent(`professional ${deviceType} equipment for office meeting room, white background, product photography`);

export const devices: Device[] = [
  {
    id: 'device-1',
    name: 'Epson 投影仪 Pro',
    typeId: 'type-1',
    image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${imagePrompt('projector')}&image_size=square_hd`,
    location: 'A栋3层会议室A',
    description: '高清1080P投影仪，支持无线投屏，亮度3500流明，适合中小型会议使用',
    usageInstructions: '1. 连接电源 2. 按遥控器开机 3. 选择HDMI或无线投屏 4. 使用完毕后按关机键',
    maxBorrowHours: 8,
    isActive: true,
    tags: ['高清', '无线', '3D'],
  },
  {
    id: 'device-2',
    name: 'Logitech 摄像头 C930e',
    typeId: 'type-2',
    image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${imagePrompt('webcam camera')}&image_size=square_hd`,
    location: 'A栋3层设备柜',
    description: '1080P高清摄像头，自动对焦，内置麦克风，适合视频会议',
    usageInstructions: '1. USB连接电脑 2. 系统自动识别 3. 视频软件中选择设备',
    maxBorrowHours: 24,
    isActive: true,
    tags: ['高清', 'USB', '自动对焦'],
  },
  {
    id: 'device-3',
    name: 'Sony 录音笔 ICD-PX470',
    typeId: 'type-3',
    image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${imagePrompt('digital voice recorder')}&image_size=square_hd`,
    location: 'B栋2层前台',
    description: '4GB内存，支持MP3格式录音，续航时间长，适合会议记录',
    usageInstructions: '1. 长按REC开始录音 2. 按STOP停止 3. USB连接电脑导出文件',
    maxBorrowHours: 48,
    isActive: true,
    tags: ['便携', '长续航'],
  },
  {
    id: 'device-4',
    name: '华为会议平板 IdeaHub',
    typeId: 'type-4',
    image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${imagePrompt('smart interactive whiteboard')}&image_size=square_hd`,
    location: 'C栋1层大会议室',
    description: '65寸4K触控屏，内置摄像头麦克风，支持白板书写和无线投屏',
    usageInstructions: '1. 触摸开机 2. 选择会议模式 3. 扫码投屏',
    maxBorrowHours: 4,
    isActive: true,
    tags: ['4K', '触控', '智能'],
  },
  {
    id: 'device-5',
    name: 'Shure 无线麦克风 BLX24',
    typeId: 'type-5',
    image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${imagePrompt('wireless microphone system')}&image_size=square_hd`,
    location: 'A栋3层设备柜',
    description: '专业级手持无线麦克风，50米传输距离，音质清晰',
    usageInstructions: '1. 安装电池 2. 打开接收器电源 3. 麦克风对准嘴巴使用',
    maxBorrowHours: 8,
    isActive: true,
    tags: ['专业', '无线', '远距'],
  },
  {
    id: 'device-6',
    name: 'BenQ 便携投影仪',
    typeId: 'type-1',
    image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${imagePrompt('portable mini projector')}&image_size=square_hd`,
    location: 'B栋2层设备柜',
    description: '便携投影仪，支持手机投屏，内置电池，适合外出演示',
    usageInstructions: '1. 按电源键开机 2. 调整对焦 3. 连接手机投屏',
    maxBorrowHours: 12,
    isActive: true,
    tags: ['便携', '内置电池', '手机投屏'],
  },
];

export const defaultSettings: Settings = {
  maxBorrowHours: 24,
  maxAdvanceDays: 30,
  cancelBeforeHours: 2,
  returnReminderMinutes: 30,
};

const now = new Date();
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
const dayAfter = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

export const mockBookings: Booking[] = [
  {
    id: 'booking-1',
    deviceId: 'device-1',
    userId: 'user-1',
    departmentId: 'dept-1',
    startTime: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString(),
    purpose: '产品需求评审会议',
    status: 'pending',
    createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'booking-2',
    deviceId: 'device-2',
    userId: 'user-2',
    departmentId: 'dept-2',
    startTime: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(now.getTime() + 1 * 60 * 60 * 1000).toISOString(),
    purpose: '远程客户会议',
    status: 'active',
    createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'booking-3',
    deviceId: 'device-3',
    userId: 'user-3',
    departmentId: 'dept-3',
    startTime: new Date(tomorrow.getTime() + 9 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(tomorrow.getTime() + 11 * 60 * 60 * 1000).toISOString(),
    purpose: '市场调研访谈记录',
    status: 'pending',
    createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'booking-4',
    deviceId: 'device-4',
    userId: 'user-1',
    departmentId: 'dept-1',
    startTime: new Date(dayAfter.getTime() + 10 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(dayAfter.getTime() + 12 * 60 * 60 * 1000).toISOString(),
    purpose: '技术方案讨论',
    status: 'pending',
    createdAt: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'booking-5',
    deviceId: 'device-5',
    userId: 'user-2',
    departmentId: 'dept-2',
    startTime: new Date(yesterday.getTime() + 14 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(yesterday.getTime() + 16 * 60 * 60 * 1000).toISOString(),
    purpose: '产品发布会彩排',
    status: 'completed',
    createdAt: new Date(yesterday.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    returnedAt: new Date(yesterday.getTime() + 16 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'booking-6',
    deviceId: 'device-1',
    userId: 'user-3',
    departmentId: 'dept-3',
    startTime: new Date(tomorrow.getTime() + 14 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(tomorrow.getTime() + 16 * 60 * 60 * 1000).toISOString(),
    purpose: '市场活动培训',
    status: 'pending',
    createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'booking-7',
    deviceId: 'device-2',
    userId: 'user-1',
    departmentId: 'dept-1',
    startTime: new Date(yesterday.getTime() + 9 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(yesterday.getTime() + 10 * 60 * 60 * 1000).toISOString(),
    purpose: '技术分享视频录制',
    status: 'completed',
    createdAt: new Date(yesterday.getTime() - 48 * 60 * 60 * 1000).toISOString(),
    returnedAt: new Date(yesterday.getTime() + 10 * 60 * 60 * 1000).toISOString(),
  },
];

export const mockUnavailableDates: UnavailableDate[] = [
  {
    id: 'date-1',
    date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    reason: '设备维护日',
    isRecurring: false,
  },
  {
    id: 'date-2',
    date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    reason: '公司年会',
    isRecurring: false,
  },
];
