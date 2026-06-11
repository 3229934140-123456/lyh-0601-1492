import { CheckCircle, XCircle, Search, User } from 'lucide-react';
import { useState, useMemo } from 'react';
import useStore from '@/store/useStore';
import type { BookingStatus } from '@/types';
import Navbar from '@/components/Navbar';
import AdminSidebar from '@/components/AdminSidebar';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import Select from '@/components/Select';
import Input from '@/components/Input';
import { formatDateTime, formatRelative } from '@/utils/dateUtils';

const AdminBookings = () => {
  const { bookings, devices, users, departments, confirmReturn, cancelBooking, updateBookingStatus } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const filteredBookings = useMemo(() => {
    return bookings
      .filter(b => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (!searchQuery) return true;
        const deviceName = devices.find(d => d.id === b.deviceId)?.name.toLowerCase();
        const userName = users.find(u => u.id === b.userId)?.name.toLowerCase();
        const deptName = departments.find(d => d.id === b.departmentId)?.name.toLowerCase();
        return (
          deviceName?.includes(searchQuery.toLowerCase()) ||
          userName?.includes(searchQuery.toLowerCase()) ||
          deptName?.includes(searchQuery.toLowerCase()) ||
          b.purpose.toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings, statusFilter, searchQuery, devices, users, departments]);

  const tabs = [
    { value: 'all', label: '全部' },
    { value: 'pending', label: '待使用' },
    { value: 'active', label: '使用中' },
    { value: 'completed', label: '已完成' },
    { value: 'cancelled', label: '已取消' },
    { value: 'overdue', label: '已逾期' },
  ];

  const getDeviceName = (deviceId: string) => devices.find(d => d.id === deviceId)?.name || '未知设备';
  const getUserName = (userId: string) => users.find(u => u.id === userId)?.name || '未知用户';
  const getDepartmentName = (deptId: string) => departments.find(d => d.id === deptId)?.name || '未知部门';

  const handleConfirmReturn = (bookingId: string) => {
    confirmReturn(bookingId);
  };

  const handleCancelBooking = () => {
    if (selectedBooking) {
      cancelBooking(selectedBooking, cancelReason);
      setShowCancelModal(false);
      setSelectedBooking(null);
      setCancelReason('');
    }
  };

  const openCancelModal = (bookingId: string) => {
    setSelectedBooking(bookingId);
    setShowCancelModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-8">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">预约管理</h1>
              <p className="text-gray-500">查看和管理所有设备预约记录</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 mb-6">
              <div className="p-4 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="搜索设备、用户、部门或用途..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as BookingStatus | 'all')}
                    options={tabs.map(t => ({ value: t.value, label: t.label }))}
                    className="w-40"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">设备</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用途</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredBookings.map(booking => (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mr-2">
                              <User size={16} className="text-gray-500" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{getUserName(booking.userId)}</p>
                              <p className="text-xs text-gray-500">{getDepartmentName(booking.departmentId)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{getDeviceName(booking.deviceId)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <p>{formatDateTime(booking.startTime)}</p>
                          <p className="text-gray-400">至 {formatDateTime(booking.endTime, 'HH:mm')}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-[200px] truncate">{booking.purpose}</td>
                        <td className="px-6 py-4">
                          <StatusBadge status={booking.status} />
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {formatRelative(booking.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {(booking.status === 'pending' || booking.status === 'active') && (
                            <>
                              <button
                                onClick={() => handleConfirmReturn(booking.id)}
                                className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors mr-1"
                                title="确认归还"
                              >
                                <CheckCircle size={18} />
                              </button>
                              <button
                                onClick={() => openCancelModal(booking.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="取消预约"
                              >
                                <XCircle size={18} />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredBookings.length === 0 && (
                <div className="p-12 text-center">
                  <Search size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">没有找到预约记录</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="取消预约"
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">确定要取消此预约吗？</p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">取消原因</label>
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
              取消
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
      </Modal>
    </div>
  );
};

export default AdminBookings;
