import { format, parseISO, differenceInHours, differenceInMinutes, isSameDay, addDays, startOfDay, endOfDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { Booking, UnavailableDate, ConflictResult, TimeSlot } from '@/types';

export const formatDateTime = (date: string | Date, pattern: string = 'yyyy-MM-dd HH:mm'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern, { locale: zhCN });
};

export const formatDate = (date: string | Date, pattern: string = 'yyyy-MM-dd'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern, { locale: zhCN });
};

export const formatTime = (date: string | Date, pattern: string = 'HH:mm'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern, { locale: zhCN });
};

export const formatRelative = (date: string | Date): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diffMinutes = differenceInMinutes(d, now);
  const diffHours = differenceInHours(d, now);

  if (diffMinutes < 0) {
    if (diffMinutes > -60) return `${Math.abs(diffMinutes)}分钟前`;
    if (diffHours > -24) return `${Math.abs(diffHours)}小时前`;
    return formatDate(d);
  }

  if (diffMinutes < 60) return `${diffMinutes}分钟后`;
  if (diffHours < 24) return `${diffHours}小时后`;
  return formatDate(d);
};

export const getDurationHours = (start: string | Date, end: string | Date): number => {
  const s = typeof start === 'string' ? parseISO(start) : start;
  const e = typeof end === 'string' ? parseISO(end) : end;
  return Number((differenceInMinutes(e, s) / 60).toFixed(1));
};

export const generateTimeSlots = (date: Date, startHour: number = 8, endHour: number = 20, interval: number = 30): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const baseDate = startOfDay(date);

  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += interval) {
      const slotStart = new Date(baseDate.getTime() + hour * 60 * 60 * 1000 + minute * 60 * 1000);
      const slotEnd = new Date(slotStart.getTime() + interval * 60 * 1000);
      slots.push({
        start: slotStart.toISOString(),
        end: slotEnd.toISOString(),
      });
    }
  }

  return slots;
};

export const getDaysInWeek = (date: Date): Date[] => {
  const days: Date[] = [];
  const startOfWeek = new Date(date);
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
  startOfWeek.setDate(diff);

  for (let i = 0; i < 7; i++) {
    days.push(new Date(startOfWeek.getTime() + i * 24 * 60 * 60 * 1000));
  }

  return days;
};

export const getWeeksInMonth = (date: Date): Date[][] => {
  const weeks: Date[][] = [];
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  let currentWeek: Date[] = [];
  let currentDate = new Date(firstDay);

  const firstDayOfWeek = currentDate.getDay();
  const prevMonthDays = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  for (let i = prevMonthDays - 1; i >= 0; i--) {
    currentWeek.push(new Date(year, month, -i));
  }

  while (currentDate <= lastDay) {
    currentWeek.push(new Date(currentDate));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  if (currentWeek.length > 0) {
    const remainingDays = 7 - currentWeek.length;
    for (let i = 1; i <= remainingDays; i++) {
      currentWeek.push(new Date(year, month + 1, i));
    }
    weeks.push(currentWeek);
  }

  return weeks;
};

export const isDateUnavailable = (date: Date, unavailableDates: UnavailableDate[], deviceId?: string): boolean => {
  const dateStr = formatDate(date);
  return unavailableDates.some(ud => {
    if (ud.deviceId && deviceId && ud.deviceId !== deviceId) return false;
    return ud.date === dateStr;
  });
};

export const checkConflict = (
  deviceId: string,
  startTime: string,
  endTime: string,
  bookings: Booking[],
  unavailableDates: UnavailableDate[],
  excludeBookingId?: string
): ConflictResult => {
  const start = parseISO(startTime);
  const end = parseISO(endTime);

  const conflictingBookings = bookings.filter(booking => {
    if (excludeBookingId && booking.id === excludeBookingId) return false;
    if (booking.deviceId !== deviceId) return false;
    if (booking.status === 'cancelled' || booking.status === 'completed') return false;

    const bookingStart = parseISO(booking.startTime);
    const bookingEnd = parseISO(booking.endTime);

    return start < bookingEnd && end > bookingStart;
  });

  const conflictingDates: UnavailableDate[] = [];
  let checkDate = startOfDay(start);
  const endCheckDate = endOfDay(end);

  while (checkDate <= endCheckDate) {
    if (isDateUnavailable(checkDate, unavailableDates, deviceId)) {
      const ud = unavailableDates.find(d => d.date === formatDate(checkDate) && (!d.deviceId || d.deviceId === deviceId));
      if (ud) conflictingDates.push(ud);
    }
    checkDate = addDays(checkDate, 1);
  }

  return {
    hasConflict: conflictingBookings.length > 0 || conflictingDates.length > 0,
    conflictingBookings,
    unavailableDates: conflictingDates,
  };
};

export const getBookingStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '待使用',
    active: '使用中',
    completed: '已完成',
    cancelled: '已取消',
    overdue: '已逾期',
  };
  return statusMap[status] || status;
};

export const getBookingStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: 'bg-blue-100 text-blue-700',
    active: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-600',
    overdue: 'bg-red-100 text-red-700',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-600';
};

export const validateBookingTime = (
  startTime: string,
  endTime: string,
  maxBorrowHours: number,
  maxAdvanceDays: number
): { valid: boolean; message?: string } => {
  const start = parseISO(startTime);
  const end = parseISO(endTime);
  const now = new Date();

  if (start < now) {
    return { valid: false, message: '预约开始时间不能早于当前时间' };
  }

  if (end <= start) {
    return { valid: false, message: '结束时间必须晚于开始时间' };
  }

  const duration = getDurationHours(start, end);
  if (duration > maxBorrowHours) {
    return { valid: false, message: `最长借用时长为${maxBorrowHours}小时` };
  }

  const advanceDays = differenceInHours(start, now) / 24;
  if (advanceDays > maxAdvanceDays) {
    return { valid: false, message: `最多可提前${maxAdvanceDays}天预约` };
  }

  return { valid: true };
};

export const canCancelBooking = (booking: Booking, cancelBeforeHours: number): boolean => {
  if (booking.status !== 'pending') return false;
  const startTime = parseISO(booking.startTime);
  const now = new Date();
  return differenceInHours(startTime, now) >= cancelBeforeHours;
};

export const getBookingReminderText = (booking: Booking, reminderMinutes: number = 30): string | null => {
  if (booking.status !== 'pending' && booking.status !== 'active') return null;

  const now = new Date();
  const endTime = parseISO(booking.endTime);
  const diffMinutes = differenceInMinutes(endTime, now);

  if (diffMinutes > 0 && diffMinutes <= reminderMinutes) {
    return `距离预约结束还有${diffMinutes}分钟，请准备归还设备`;
  }

  if (diffMinutes < 0) {
    return `预约已逾期${Math.abs(diffMinutes)}分钟，请尽快归还设备`;
  }

  return null;
};

export interface DeviceAvailability {
  isAvailableNow: boolean;
  currentBooking: Booking | null;
  nextBooking: Booking | null;
  nextAvailableTime: Date | null;
}

export const getDeviceAvailability = (bookings: Booking[]): DeviceAvailability => {
  const now = new Date();
  const activeBookings = bookings.filter(b => b.status !== 'cancelled' && b.status !== 'completed');
  
  const currentBooking = activeBookings.find(b => {
    const start = parseISO(b.startTime);
    const end = parseISO(b.endTime);
    return start <= now && end > now;
  }) || null;

  const upcomingBookings = activeBookings
    .filter(b => {
      const start = parseISO(b.startTime);
      return start > now;
    })
    .sort((a, b) => parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime());

  const nextBooking = upcomingBookings[0] || null;

  let nextAvailableTime: Date | null = null;
  if (currentBooking) {
    nextAvailableTime = parseISO(currentBooking.endTime);
  } else if (nextBooking) {
    nextAvailableTime = new Date();
  } else {
    nextAvailableTime = new Date();
  }

  return {
    isAvailableNow: !currentBooking,
    currentBooking,
    nextBooking,
    nextAvailableTime,
  };
};
