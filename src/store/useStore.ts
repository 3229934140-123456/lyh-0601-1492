import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Device, Booking, UnavailableDate, Settings, Department, DeviceType, BookingStatus } from '@/types';
import { users, departments, deviceTypes, devices, defaultSettings, mockBookings, mockUnavailableDates } from '@/data/mockData';

interface AppState {
  currentUser: User | null;
  users: User[];
  departments: Department[];
  deviceTypes: DeviceType[];
  devices: Device[];
  bookings: Booking[];
  unavailableDates: UnavailableDate[];
  settings: Settings;

  login: (userId: string) => void;
  logout: () => void;

  addDevice: (device: Omit<Device, 'id'>) => void;
  updateDevice: (id: string, device: Partial<Device>) => void;
  deleteDevice: (id: string) => void;

  addBooking: (booking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => void;
  cancelBooking: (id: string, reason?: string) => void;
  confirmReturn: (id: string) => void;
  updateBookingStatus: (id: string, status: BookingStatus) => void;

  addUnavailableDate: (date: Omit<UnavailableDate, 'id'>) => void;
  deleteUnavailableDate: (id: string) => void;

  updateSettings: (settings: Partial<Settings>) => void;

  getDeviceBookings: (deviceId: string) => Booking[];
  getUserBookings: (userId: string) => Booking[];
}

const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users,
      departments,
      deviceTypes,
      devices,
      bookings: mockBookings,
      unavailableDates: mockUnavailableDates,
      settings: defaultSettings,

      login: (userId: string) => {
        const user = get().users.find(u => u.id === userId);
        if (user) set({ currentUser: user });
      },

      logout: () => {
        set({ currentUser: null });
      },

      addDevice: (device) => {
        const newDevice: Device = {
          ...device,
          id: `device-${Date.now()}`,
        };
        set(state => ({ devices: [...state.devices, newDevice] }));
      },

      updateDevice: (id, device) => {
        set(state => ({
          devices: state.devices.map(d => d.id === id ? { ...d, ...device } : d),
        }));
      },

      deleteDevice: (id) => {
        set(state => ({
          devices: state.devices.filter(d => d.id !== id),
        }));
      },

      addBooking: (booking) => {
        const newBooking: Booking = {
          ...booking,
          id: `booking-${Date.now()}`,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        set(state => ({ bookings: [...state.bookings, newBooking] }));
      },

      cancelBooking: (id, reason) => {
        set(state => ({
          bookings: state.bookings.map(b =>
            b.id === id ? { ...b, status: 'cancelled', cancelReason: reason } : b
          ),
        }));
      },

      confirmReturn: (id) => {
        set(state => ({
          bookings: state.bookings.map(b =>
            b.id === id ? { ...b, status: 'completed', returnedAt: new Date().toISOString() } : b
          ),
        }));
      },

      updateBookingStatus: (id, status) => {
        set(state => ({
          bookings: state.bookings.map(b =>
            b.id === id ? { ...b, status } : b
          ),
        }));
      },

      addUnavailableDate: (date) => {
        const newDate: UnavailableDate = {
          ...date,
          id: `date-${Date.now()}`,
        };
        set(state => ({ unavailableDates: [...state.unavailableDates, newDate] }));
      },

      deleteUnavailableDate: (id) => {
        set(state => ({
          unavailableDates: state.unavailableDates.filter(d => d.id !== id),
        }));
      },

      updateSettings: (settings) => {
        set(state => ({ settings: { ...state.settings, ...settings } }));
      },

      getDeviceBookings: (deviceId) => {
        return get().bookings.filter(b => b.deviceId === deviceId);
      },

      getUserBookings: (userId) => {
        return get().bookings.filter(b => b.userId === userId);
      },
    }),
    {
      name: 'device-booking-storage',
      partialize: (state) => ({
        devices: state.devices,
        bookings: state.bookings,
        unavailableDates: state.unavailableDates,
        settings: state.settings,
        currentUser: state.currentUser,
      }),
    }
  )
);

export default useStore;
