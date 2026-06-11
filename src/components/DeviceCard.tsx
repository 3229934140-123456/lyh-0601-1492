import { MapPin, Clock, Calendar, Info, CheckCircle, Clock3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Device, Booking, DeviceType } from '@/types';
import { formatDateTime, formatTime, getDeviceAvailability } from '@/utils/dateUtils';
import Button from './Button';

interface DeviceCardProps {
  device: Device;
  deviceType: DeviceType | undefined;
  bookings: Booking[];
  onViewDetail: (device: Device) => void;
}

const DeviceCard = ({ device, deviceType, bookings, onViewDetail }: DeviceCardProps) => {
  const navigate = useNavigate();
  const availability = getDeviceAvailability(bookings);

  const getStatusDisplay = () => {
    if (availability.isAvailableNow) {
      if (availability.nextBooking) {
        const nextStart = new Date(availability.nextBooking.startTime);
        const now = new Date();
        const diffMinutes = Math.floor((nextStart.getTime() - now.getTime()) / 60000);
        if (diffMinutes < 60) {
          return {
            label: `空闲中（${diffMinutes}分钟后有预约）`,
            className: 'bg-yellow-100 text-yellow-700',
            icon: Clock3,
          };
        }
        return {
          label: '立即可用',
          className: 'bg-green-100 text-green-700',
          icon: CheckCircle,
        };
      }
      return {
        label: '立即可用',
        className: 'bg-green-100 text-green-700',
        icon: CheckCircle,
      };
    } else {
      return {
        label: '使用中',
        className: 'bg-orange-100 text-orange-700',
        icon: Clock,
      };
    }
  };

  const statusDisplay = getStatusDisplay();
  const StatusIcon = statusDisplay.icon;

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
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusDisplay.className}`}
          >
            <StatusIcon size={12} className="mr-1" />
            {statusDisplay.label}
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
          {availability.currentBooking && (
            <div className="flex items-center text-sm text-orange-600">
              <Clock size={16} className="mr-2 text-orange-400" />
              <span>
                当前使用中，{formatTime(availability.currentBooking.endTime)} 后可用
              </span>
            </div>
          )}
          {availability.nextBooking && availability.isAvailableNow && (
            <div className="flex items-center text-sm text-yellow-600">
              <Calendar size={16} className="mr-2 text-yellow-400" />
              <span>
                下一段占用：{formatDateTime(availability.nextBooking.startTime, 'MM-dd HH:mm')}
              </span>
            </div>
          )}
          {!availability.currentBooking && !availability.nextBooking && (
            <div className="flex items-center text-sm text-green-600">
              <CheckCircle size={16} className="mr-2 text-green-400" />
              <span>暂无预约，可立即借用</span>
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
