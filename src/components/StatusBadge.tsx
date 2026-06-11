import { getBookingStatusText, getBookingStatusColor } from '@/utils/dateUtils';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getBookingStatusColor(status)}`}>
      {getBookingStatusText(status)}
    </span>
  );
};

export default StatusBadge;
