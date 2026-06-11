import { Search, MapPin, FileText } from 'lucide-react';
import { useState, useMemo } from 'react';
import useStore from '@/store/useStore';
import type { Device } from '@/types';
import { formatDateTime, getDeviceAvailability } from '@/utils/dateUtils';
import Navbar from '@/components/Navbar';
import DeviceCard from '@/components/DeviceCard';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import Select from '@/components/Select';
import Input from '@/components/Input';

const DeviceList = () => {
  const { devices, deviceTypes, bookings, departments, users } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const filteredDevices = useMemo(() => {
    return devices.filter(device => {
      if (!device.isActive) return false;

      const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.location.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = typeFilter === 'all' || device.typeId === typeFilter;

      const deviceBookings = bookings.filter(b => b.deviceId === device.id);
      const availability = getDeviceAvailability(deviceBookings);
      const matchesStatus = statusFilter === 'all' ||
        (statusFilter === 'available' && availability.isAvailableNow) ||
        (statusFilter === 'in-use' && !availability.isAvailableNow);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [devices, searchQuery, typeFilter, statusFilter, bookings]);

  const getDeviceBookings = (deviceId: string) => {
    return bookings
      .filter(b => b.deviceId === deviceId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  };

  const getUserName = (userId: string) => users.find(u => u.id === userId)?.name || '未知用户';
  const getDepartmentName = (deptId: string) => departments.find(d => d.id === deptId)?.name || '未知部门';

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">设备列表</h1>
          <p className="text-gray-500">浏览和预约会议室设备</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="搜索设备名称、描述或位置..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <Select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                options={[
                  { value: 'all', label: '全部类型' },
                  ...deviceTypes.map(dt => ({ value: dt.id, label: dt.name })),
                ]}
                className="w-40"
              />
              <Select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                options={[
                  { value: 'all', label: '全部状态' },
                  { value: 'available', label: '可用' },
                  { value: 'in-use', label: '使用中' },
                ]}
                className="w-32"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDevices.map(device => (
            <DeviceCard
              key={device.id}
              device={device}
              deviceType={deviceTypes.find(dt => dt.id === device.typeId)}
              bookings={bookings.filter(b => b.deviceId === device.id)}
              onViewDetail={setSelectedDevice}
            />
          ))}
        </div>

        {filteredDevices.length === 0 && (
          <div className="text-center py-16">
            <Search size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">没有找到符合条件的设备</p>
          </div>
        )}
      </main>

      <Modal
        isOpen={!!selectedDevice}
        onClose={() => setSelectedDevice(null)}
        title="设备详情"
        size="lg"
      >
        {selectedDevice && (
          <div className="space-y-6">
            <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
              {selectedDevice.image ? (
                <img
                  src={selectedDevice.image}
                  alt={selectedDevice.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <FileText size={64} />
                </div>
              )}
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{selectedDevice.name}</h2>
              <p className="text-gray-600">{selectedDevice.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center text-sm text-gray-500 mb-1">
                  <MapPin size={14} className="mr-1.5" />
                  存放位置
                </div>
                <p className="font-medium text-gray-900">{selectedDevice.location}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center text-sm text-gray-500 mb-1">
                  <FileText size={14} className="mr-1.5" />
                  设备类型
                </div>
                <p className="font-medium text-gray-900">
                  {deviceTypes.find(dt => dt.id === selectedDevice.typeId)?.name}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">使用说明</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-600 whitespace-pre-line">{selectedDevice.usageInstructions}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedDevice.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">最近预约记录</h3>
              <div className="space-y-3">
                {getDeviceBookings(selectedDevice.id).length === 0 ? (
                  <p className="text-gray-500 text-sm">暂无预约记录</p>
                ) : (
                  getDeviceBookings(selectedDevice.id).map(booking => (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {getUserName(booking.userId)} · {getDepartmentName(booking.departmentId)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime, 'HH:mm')}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{booking.purpose}</p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DeviceList;
