import { MapPin, Clock, Calendar, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Device, Booking, DeviceType } from '@/types';
import { formatDateTime } from '@/utils/dateUtils';
import Button from './Button';

interface DeviceCardProps {
  device: Device;
  deviceType: DeviceType | undefined;
  bookings: Booking[];
  onViewDetail: (device: Device) => void;
}

const DeviceCard = ({ device, deviceType, bookings, onViewDetail }: DeviceCardProps) => {
  const navigate = useNavigate();

  const activeBookings = bookings.filter(b => b.status === 'pending' || b.status === 'active');
  const isAvailable = activeBookings.length === 0;

  const nextAvailableTime = (() => {
    const now = new Date();
    const futureBookings = bookings
      .filter(b => b.status === 'pending' && new Date(b.startTime) > now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    return futureBookings[0]?.startTime;
  })();

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 group">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        {device.image ? (
          <img
            src={device.image}
            alt={device.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <Calendar size={48} />
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
              isAvailable
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            }`}
          >
            {isAvailable ? '可用' : '使用中'}
          </span>
        </div>
        {deviceType && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-700 backdrop-blur-sm">
              {deviceType.name}
            </span>
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-base font-semibold text-gray-900 mb-2 line-clamp-1">{device.name}</h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{device.description}</p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <MapPin size={16} className="mr-2 text-gray-400" />
            <span className="truncate">{device.location}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Clock size={16} className="mr-2 text-gray-400" />
            <span>最长借用 {device.maxBorrowHours} 小时</span>
          </div>
          {nextAvailableTime && (
            <div className="flex items-center text-sm text-gray-600">
              <Calendar size={16} className="mr-2 text-gray-400" />
              <span>下次可用 {formatDateTime(nextAvailableTime, 'MM-dd HH:mm')}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {device.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => onViewDetail(device)}
          >
            <Info size={16} className="mr-1.5" />
            详情
          </Button>
          <Button
            size="sm"
            className="flex-1"
            onClick={() => navigate(`/booking?deviceId=${device.id}`)}
          >
            <Calendar size={16} className="mr-1.5" />
            预约
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeviceCard;
