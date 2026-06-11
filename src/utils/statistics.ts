import { parseISO, differenceInHours } from 'date-fns';
import type { Booking, Device, Department, DeviceStatistics, DepartmentStatistics } from '@/types';

export const calculateDeviceStatistics = (
  devices: Device[],
  bookings: Booking[]
): DeviceStatistics[] => {
  return devices.map(device => {
    const deviceBookings = bookings.filter(b => b.deviceId === device.id && b.status !== 'cancelled');
    const totalBookings = deviceBookings.length;
    const totalHours = deviceBookings.reduce((sum, b) => {
      const start = parseISO(b.startTime);
      const end = parseISO(b.endTime);
      return sum + (differenceInHours(end, start));
    }, 0);

    const totalHoursInPeriod = 30 * 8;
    const utilizationRate = totalHours > 0 ? Math.min(100, Math.round((totalHours / totalHoursInPeriod) * 100)) : 0;

    return {
      deviceId: device.id,
      deviceName: device.name,
      totalBookings,
      totalHours: Number(totalHours.toFixed(1)),
      utilizationRate,
    };
  }).sort((a, b) => b.totalBookings - a.totalBookings);
};

export const calculateDepartmentStatistics = (
  departments: Department[],
  bookings: Booking[]
): DepartmentStatistics[] => {
  return departments.map(dept => {
    const deptBookings = bookings.filter(b => b.departmentId === dept.id && b.status !== 'cancelled');
    const totalBookings = deptBookings.length;
    const totalHours = deptBookings.reduce((sum, b) => {
      const start = parseISO(b.startTime);
      const end = parseISO(b.endTime);
      return sum + (differenceInHours(end, start));
    }, 0);

    return {
      departmentId: dept.id,
      departmentName: dept.name,
      totalBookings,
      totalHours: Number(totalHours.toFixed(1)),
    };
  }).sort((a, b) => b.totalBookings - a.totalBookings);
};

export const getTopDevices = (statistics: DeviceStatistics[], limit: number = 5): DeviceStatistics[] => {
  return [...statistics].sort((a, b) => b.totalBookings - a.totalBookings).slice(0, limit);
};

export const getTopDepartments = (statistics: DepartmentStatistics[], limit: number = 5): DepartmentStatistics[] => {
  return [...statistics].sort((a, b) => b.totalBookings - a.totalBookings).slice(0, limit);
};
