import { Calendar, MapPin, X, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import useStore from '@/store/useStore';
import type { Booking, BookingStatus } from '@/types';
import {
  formatDateTime,
  formatRelative,
  getDurationHours,
  canCancelBooking,
  getBookingReminderText,
} from '@/utils/dateUtils';
import Navbar from '@/components/Navbar';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';

const MyBookings = () => {
  const { currentUser, bookings, devices, settings, cancelBooking } = useStore();
  const [activeTab, setActiveTab] = useState<BookingStatus | 'all'>('all');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [reminders, setReminders] = useState<{ booking: Booking; message: string }[]>([]);

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return bookings
      .filter(b => b.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings, currentUser]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'all') return myBookings;
    return myBookings.filter(b => b.status === activeTab);
  }, [myBookings, activeTab]);

  useEffect(() => {
    const checkReminders = () => {
      const newReminders: { booking: Booking; message: string }[] = [];
      myBookings.forEach(booking => {
        const reminder = getBookingReminderText(booking, settings.returnReminderMinutes);
        if (reminder) {
          newReminders.push({ booking, message: reminder });
        }
      });
      setReminders(newReminders);
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [myBookings, settings.returnReminderMinutes]);

  const tabs = [
    { value: 'all', label: '全部' },
    { value: 'pending', label: '待使用' },
    { value: 'active', label: '使用中' },
    { value: 'completed', label: '已完成' },
    { value: 'cancelled', label: '已取消' },
  ];

  const getDeviceName = (deviceId: string) => devices.find(d => d.id === deviceId)?.name || '未知设备';
  const getDeviceImage = (deviceId: string) => devices.find(d => d.id === deviceId)?.image || '';
  const getDeviceLocation = (deviceId: string) => devices.find(d => d.id === deviceId)?.location || '';

  const handleCancelBooking = () => {
    if (!selectedBooking) return;
    cancelBooking(selectedBooking.id, cancelReason);
    setShowCancelModal(false);
    setSelectedBooking(null);
    setCancelReason('');
  };

  const openCancelModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">我的预约</h1>
          <p className="text-gray-500">查看和管理您的设备预约记录</p>
        </div>

        {reminders.length > 0 && (
          <div className="mb-6 space-y-3">
            {reminders.map(({ booking, message }) => (
              <div
                key={`reminder-${booking.id}`}
                className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start"
              >
                <AlertTriangle size={20} className="text-orange-500 mr-3 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-orange-800">{getDeviceName(booking.deviceId)}</p>
                  <p className="text-sm text-orange-700 mt-0.5">{message}</p>
                  <p className="text-xs text-orange-600 mt-1">
                    预约时间：{formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime, 'HH:mm')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value as BookingStatus | 'all')}
                className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  activeTab === tab.value
                    ? 'text-blue-700 border-blue-700'
                    : 'text-gray-500 border-transparent hover:text-gray-700'
                }`}
              >
                {tab.label}
                <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {tab.value === 'all'
                    ? myBookings.length
                    : myBookings.filter(b => b.status === tab.value).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">暂无预约记录</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map(booking => (
              <div
                key={booking.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="sm:w-40 h-32 sm:h-auto bg-gray-100 flex-shrink-0">
                    {getDeviceImage(booking.deviceId) ? (
                      <img
                        src={getDeviceImage(booking.deviceId)}
                        alt={getDeviceName(booking.deviceId)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Calendar size={32} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {getDeviceName(booking.deviceId)}
                          </h3>
                          <StatusBadge status={booking.status} />
                        </div>
                        <div className="space-y-1.5 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Clock size={14} className="mr-2 text-gray-400" />
                            <span>
                              {formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime, 'HH:mm')}
                              <span className="text-gray-400 ml-2">
                                ({getDurationHours(booking.startTime, booking.endTime)}小时)
                              </span>
                            </span>
                          </div>
                          <div className="flex items-center">
                            <MapPin size={14} className="mr-2 text-gray-400" />
                            <span>{getDeviceLocation(booking.deviceId)}</span>
                          </div>
                          <div className="text-gray-500">
                            用途：{booking.purpose}
                          </div>
                          <div className="text-xs text-gray-400">
                            创建于 {formatRelative(booking.createdAt)}
                          </div>
                        </div>
                      </div>
                      <div className="flex sm:flex-col gap-2 sm:gap-2 sm:min-w-[120px]">
                        {canCancelBooking(booking, settings.cancelBeforeHours) && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => openCancelModal(booking)}
                            className="flex-1 sm:flex-none"
                          >
                            <X size={14} className="mr-1" />
                            取消预约
                          </Button>
                        )}
                        {booking.status === 'active' && (
                          <div className="flex items-center text-xs text-yellow-600 bg-yellow-50 px-3 py-1.5 rounded-lg">
                            <CheckCircle size={12} className="mr-1" />
                            使用中
                          </div>
                        )}
                        {booking.status === 'completed' && booking.returnedAt && (
                          <div className="text-xs text-gray-500 text-right">
                            归还于 {formatDateTime(booking.returnedAt, 'MM-dd HH:mm')}
                          </div>
                        )}
                        {booking.status === 'cancelled' && booking.cancelReason && (
                          <div className="text-xs text-gray-500 text-right">
                            取消原因：{booking.cancelReason}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="取消预约"
        size="md"
      >
        {selectedBooking && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle size={20} className="text-red-500 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">确定要取消此预约吗？</p>
                  <p className="text-sm text-red-600 mt-1">
                    {getDeviceName(selectedBooking.deviceId)}
                    <br />
                    {formatDateTime(selectedBooking.startTime)} - {formatDateTime(selectedBooking.endTime, 'HH:mm')}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">取消原因（可选）</label>
              <textarea
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
                placeholder="请输入取消原因..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-none"
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowCancelModal(false)}
              >
                再想想
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={handleCancelBooking}
              >
                确认取消
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyBookings;
