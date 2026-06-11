export type UserRole = 'employee' | 'admin';

export type BookingStatus = 'pending' | 'active' | 'completed' | 'cancelled' | 'overdue';

export type DeviceStatus = 'available' | 'in-use' | 'maintenance' | 'unavailable';

export type CalendarView = 'month' | 'week' | 'day';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string;
  avatar: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface DeviceType {
  id: string;
  name: string;
  icon: string;
}

export interface Device {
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

export interface Booking {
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

export interface UnavailableDate {
  id: string;
  date: string;
  reason: string;
  deviceId?: string;
  isRecurring: boolean;
}

export interface Settings {
  maxBorrowHours: number;
  maxAdvanceDays: number;
  cancelBeforeHours: number;
  returnReminderMinutes: number;
}

export interface ConflictResult {
  hasConflict: boolean;
  conflictingBookings: Booking[];
  unavailableDates: UnavailableDate[];
}

export interface DeviceStatistics {
  deviceId: string;
  deviceName: string;
  totalBookings: number;
  totalHours: number;
  utilizationRate: number;
}

export interface DepartmentStatistics {
  departmentId: string;
  departmentName: string;
  totalBookings: number;
  totalHours: number;
}

export interface TimeSlot {
  start: string;
  end: string;
}
