import { Calendar, Clock, ChevronLeft, ChevronRight, AlertCircle, CheckCircle, User, ExternalLink } from 'lucide-react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { parseISO, isSameDay, startOfMonth, endOfMonth, isToday } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import useStore from '@/store/useStore';
import type { CalendarView, Booking } from '@/types';
import {
  formatDate,
  formatTime,
  formatDateTime,
  getDaysInWeek,
  getWeeksInMonth,
  generateTimeSlots,
  checkConflict,
  validateBookingTime,
  getDurationHours,
} from '@/utils/dateUtils';
import Navbar from '@/components/Navbar';
import Button from '@/components/Button';
import Select from '@/components/Select';
import Textarea from '@/components/Textarea';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';

const BookingCalendar = () => {
  const { devices, bookings, unavailableDates, currentUser, settings, departments, addBooking } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const deviceIdParam = searchParams.get('deviceId');
  const dayViewRef = useRef<HTMLDivElement>(null);

  const [selectedDevice, setSelectedDevice] = useState(deviceIdParam || '');
  const [view, setView] = useState<CalendarView>('week');
  const [currentDate, setCurrentDate] = useState(() => {
    const saved = localStorage.getItem('calendar-current-date');
    return saved ? new Date(saved) : new Date();
  });
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    const saved = localStorage.getItem('calendar-selected-date');
    return saved ? new Date(saved) : null;
  });
  const [selectedStartTime, setSelectedStartTime] = useState<string>(() => {
    return localStorage.getItem('calendar-start-time') || '';
  });
  const [selectedEndTime, setSelectedEndTime] = useState<string>(() => {
    return localStorage.getItem('calendar-end-time') || '';
  });
  const [purpose, setPurpose] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);

  const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const hours = Array.from({ length: 13 }, (_, i) => i + 8);

  useEffect(() => {
    if (deviceIdParam) {
      setSelectedDevice(deviceIdParam);
    }
  }, [deviceIdParam]);

  useEffect(() => {
    localStorage.setItem('calendar-current-date', currentDate.toISOString());
  }, [currentDate]);

  useEffect(() => {
    if (selectedDate) {
      localStorage.setItem('calendar-selected-date', selectedDate.toISOString());
    }
  }, [selectedDate]);

  useEffect(() => {
    if (selectedStartTime) {
      localStorage.setItem('calendar-start-time', selectedStartTime);
    }
  }, [selectedStartTime]);

  useEffect(() => {
    if (selectedEndTime) {
      localStorage.setItem('calendar-end-time', selectedEndTime);
    }
  }, [selectedEndTime]);

  useEffect(() => {
    if (view === 'day' && dayViewRef.current) {
      const now = new Date();
      const currentHour = now.getHours();
      const scrollHour = Math.max(8, Math.min(currentHour, 19));
      const slotIndex = (scrollHour - 8) * 2;
      const slotElement = dayViewRef.current.querySelector(`[data-slot-index="${slotIndex}"]`);
      if (slotElement) {
        slotElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [view, currentDate]);

  const deviceBookings = useMemo(() => {
    if (!selectedDevice) return [];
    return bookings.filter(b => b.deviceId === selectedDevice && b.status !== 'cancelled');
  }, [bookings, selectedDevice]);

  const conflictResult = useMemo(() => {
    if (!selectedDevice || !selectedStartTime || !selectedEndTime) {
      return { hasConflict: false, conflictingBookings: [], unavailableDates: [] };
    }
    return checkConflict(selectedDevice, selectedStartTime, selectedEndTime, bookings, unavailableDates);
  }, [selectedDevice, selectedStartTime, selectedEndTime, bookings, unavailableDates]);

  const timeSlots = useMemo(() => {
    const dateToUse = selectedDate || currentDate;
    return generateTimeSlots(dateToUse);
  }, [selectedDate, currentDate]);

  const navigateDate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() + direction);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else {
      newDate.setDate(newDate.getDate() + direction);
    }
    setCurrentDate(newDate);
  };

  const getDateTitle = () => {
    if (view === 'month') {
      return formatDate(currentDate, 'yyyy年MM月');
    } else if (view === 'week') {
      const week = getDaysInWeek(currentDate);
      return `${formatDate(week[0], 'MM月dd日')} - ${formatDate(week[6], 'MM月dd日')}`;
    } else {
      return formatDate(currentDate, 'yyyy年MM月dd日 EEEE');
    }
  };

  const getBookingForSlot = (date: Date, hour: number) => {
    return deviceBookings.find(b => {
      const start = parseISO(b.startTime);
      const end = parseISO(b.endTime);
      const slotStart = new Date(date);
      slotStart.setHours(hour, 0, 0, 0);
      const slotEnd = new Date(date);
      slotEnd.setHours(hour + 1, 0, 0, 0);
      return slotStart < end && slotEnd > start;
    });
  };

  const handleSlotClick = (date: Date, hour: number) => {
    if (!selectedDevice) {
      alert('请先选择设备');
      return;
    }

    const startTime = new Date(date);
    startTime.setHours(hour, 0, 0, 0);

    const endTime = new Date(startTime);
    endTime.setHours(hour + 1, 0, 0, 0);

    setSelectedDate(date);
    setSelectedStartTime(startTime.toISOString());
    setSelectedEndTime(endTime.toISOString());
    setConflictMessage(null);
    setShowBookingModal(true);
  };

  const handleSubmitBooking = () => {
    if (!selectedDevice || !selectedStartTime || !selectedEndTime || !purpose || !currentUser) return;

    const device = devices.find(d => d.id === selectedDevice);
    if (!device) return;

    const validation = validateBookingTime(
      selectedStartTime,
      selectedEndTime,
      Math.min(device.maxBorrowHours, settings.maxBorrowHours),
      settings.maxAdvanceDays
    );

    if (!validation.valid) {
      setConflictMessage(validation.message || '预约时间无效');
      return;
    }

    if (conflictResult.hasConflict) {
      let message = '所选时间段存在冲突：';
      if (conflictResult.conflictingBookings.length > 0) {
        message += `\n• 与 ${conflictResult.conflictingBookings.length} 个已有预约冲突`;
      }
      if (conflictResult.unavailableDates.length > 0) {
        message += `\n• 所选日期为不可预约日期`;
      }
      setConflictMessage(message);
      return;
    }

    const newBooking: Booking = {
      id: `booking-${Date.now()}`,
      deviceId: selectedDevice,
      userId: currentUser.id,
      departmentId: currentUser.departmentId,
      startTime: selectedStartTime,
      endTime: selectedEndTime,
      purpose,
      status: new Date(selectedStartTime) <= new Date() ? 'active' : 'pending',
      createdAt: new Date().toISOString(),
    };

    addBooking({
      deviceId: selectedDevice,
      userId: currentUser.id,
      departmentId: currentUser.departmentId,
      startTime: selectedStartTime,
      endTime: selectedEndTime,
      purpose,
    });

    setLastBooking(newBooking);
    setShowBookingModal(false);
    setShowSuccessModal(true);
    setSelectedStartTime('');
    setSelectedEndTime('');
    setPurpose('');
  };

  const renderMonthView = () => {
    const weeks = getWeeksInMonth(currentDate);
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);

    return (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-200">
          {weekDays.map(day => (
            <div key={day} className="py-3 text-center text-sm font-medium text-gray-600">
              {day}
            </div>
          ))}
        </div>
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7 border-b border-gray-100 last:border-b-0">
            {week.map(date => {
              const isCurrentMonth = date >= monthStart && date <= monthEnd;
              const hasBooking = deviceBookings.some(b => isSameDay(parseISO(b.startTime), date));
              const isSelected = selectedDate && isSameDay(date, selectedDate);

              return (
                <div
                  key={date.toISOString()}
                  className={`min-h-[80px] p-2 border-r border-gray-100 last:border-r-0 cursor-pointer hover:bg-gray-50 transition-colors ${
                    !isCurrentMonth ? 'bg-gray-50' : ''
                  } ${isSelected ? 'bg-blue-50' : ''}`}
                  onClick={() => setSelectedDate(date)}
                >
                  <div className={`text-sm ${isCurrentMonth ? 'text-gray-900' : 'text-gray-400'} ${isToday(date) ? 'font-bold text-blue-600' : ''}`}>
                    {date.getDate()}
                  </div>
                  {hasBooking && isCurrentMonth && (
                    <div className="mt-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  const renderWeekView = () => {
    const days = getDaysInWeek(currentDate);

    return (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-8 border-b border-gray-200">
          <div className="py-3 px-2 text-center text-sm font-medium text-gray-400 border-r border-gray-200">
            时间
          </div>
          {days.map((day, index) => (
            <div
              key={index}
              className={`py-3 text-center border-r border-gray-100 last:border-r-0 ${isToday(day) ? 'bg-blue-50' : ''}`}
            >
              <div className="text-sm font-medium text-gray-600">{weekDays[index]}</div>
              <div className={`text-lg font-bold ${isToday(day) ? 'text-blue-600' : 'text-gray-900'}`}>
                {day.getDate()}
              </div>
            </div>
          ))}
        </div>
        <div className="overflow-y-auto max-h-[500px]">
          {hours.map(hour => (
            <div key={hour} className="grid grid-cols-8 border-b border-gray-100 last:border-b-0">
              <div className="py-4 px-2 text-center text-xs text-gray-400 border-r border-gray-200 sticky left-0 bg-white">
                {hour.toString().padStart(2, '0')}:00
              </div>
              {days.map((day, dayIndex) => {
                const booking = getBookingForSlot(day, hour);
                const isSelected =
                  selectedStartTime &&
                  selectedEndTime &&
                  parseISO(selectedStartTime).getTime() <= new Date(day).setHours(hour, 0, 0, 0) &&
                  parseISO(selectedEndTime).getTime() > new Date(day).setHours(hour, 0, 0, 0);

                return (
                  <div
                    key={dayIndex}
                    className={`min-h-[48px] border-r border-gray-100 last:border-r-0 cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-200' : booking ? 'bg-blue-100' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleSlotClick(day, hour)}
                  >
                    {booking && (
                      <div className="p-1 text-xs text-blue-700 truncate">
                        {booking.purpose}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const viewDate = selectedDate || currentDate;
    return (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="text-xl font-bold text-gray-900">
            {formatDate(viewDate, 'yyyy年MM月dd日 EEEE')}
          </div>
        </div>
        <div ref={dayViewRef} className="overflow-y-auto max-h-[500px]">
          {timeSlots.map((slot, index) => {
            const booking = deviceBookings.find(b => {
              const start = parseISO(b.startTime);
              const end = parseISO(b.endTime);
              return parseISO(slot.start) < end && parseISO(slot.end) > start;
            });
            const isSelected =
              selectedStartTime &&
              selectedEndTime &&
              parseISO(selectedStartTime) <= parseISO(slot.start) &&
              parseISO(selectedEndTime) > parseISO(slot.start);
            const slotTime = parseISO(slot.start);
            const isPast = slotTime < new Date();

            return (
              <div
                key={index}
                data-slot-index={index}
                className={`flex border-b border-gray-100 last:border-b-0 transition-colors ${
                  isPast
                    ? 'bg-gray-50 cursor-not-allowed opacity-50'
                    : isSelected
                    ? 'bg-blue-100 cursor-pointer'
                    : booking
                    ? 'bg-blue-50 cursor-not-allowed'
                    : 'hover:bg-blue-50 cursor-pointer'
                }`}
                onClick={() => {
                  if (isPast || booking) return;
                  setSelectedDate(viewDate);
                  setSelectedStartTime(slot.start);
                  setSelectedEndTime(slot.end);
                  setConflictMessage(null);
                  setShowBookingModal(true);
                }}
              >
                <div className="w-24 py-3 px-4 text-sm text-gray-500 border-r border-gray-200">
                  {formatTime(slot.start)}
                </div>
                <div className="flex-1 py-3 px-4">
                  {booking ? (
                    <div className="text-sm text-blue-700 font-medium">
                      {booking.purpose}
                      <span className="text-xs text-gray-500 ml-2">
                        {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                      </span>
                    </div>
                  ) : isPast ? (
                    <div className="text-sm text-gray-400">已过</div>
                  ) : (
                    <div className="text-sm text-green-600 font-medium">可预约</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">预约日历</h1>
          <p className="text-gray-500">选择设备和时间段进行预约</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-72 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-3">选择设备</h3>
              <Select
                value={selectedDevice}
                onChange={e => setSelectedDevice(e.target.value)}
                options={[
                  { value: '', label: '请选择设备' },
                  ...devices.filter(d => d.isActive).map(d => ({ value: d.id, label: d.name })),
                ]}
              />
            </div>

            {selectedDevice && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">已选设备信息</h3>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">
                    <span className="text-gray-500">设备名称：</span>
                    {devices.find(d => d.id === selectedDevice)?.name}
                  </p>
                  <p className="text-gray-600">
                    <span className="text-gray-500">存放位置：</span>
                    {devices.find(d => d.id === selectedDevice)?.location}
                  </p>
                  <p className="text-gray-600">
                    <span className="text-gray-500">最长借用：</span>
                    {devices.find(d => d.id === selectedDevice)?.maxBorrowHours}小时
                  </p>
                </div>
              </div>
            )}

            {selectedDevice && deviceBookings.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">已有预约</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {deviceBookings
                    .filter(b => new Date(b.endTime) > new Date())
                    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                    .slice(0, 5)
                    .map(booking => (
                      <div key={booking.id} className="p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <StatusBadge status={booking.status} />
                        </div>
                        <p className="text-xs text-gray-600">
                          {formatDateTime(booking.startTime, 'MM-dd HH:mm')} - {formatTime(booking.endTime)}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-1">{booking.purpose}</p>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigateDate(-1)}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <h2 className="text-lg font-semibold text-gray-900 min-w-[180px] text-center">
                    {getDateTitle()}
                  </h2>
                  <button
                    onClick={() => navigateDate(1)}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                  <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date())}>
                    今天
                  </Button>
                </div>
                <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                  {(['month', 'week', 'day'] as CalendarView[]).map(v => (
                    <button
                      key={v}
                      onClick={() => setView(v)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                        view === v
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {v === 'month' ? '月' : v === 'week' ? '周' : '日'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {view === 'month' && renderMonthView()}
            {view === 'week' && renderWeekView()}
            {view === 'day' && renderDayView()}
          </div>
        </div>
      </main>

      <Modal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        title="提交预约"
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <Calendar size={16} className="mr-2 text-gray-400" />
              <span>设备：{devices.find(d => d.id === selectedDevice)?.name}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <Clock size={16} className="mr-2 text-gray-400" />
              <span>
                时间：{selectedStartTime && formatDateTime(selectedStartTime)} - {selectedEndTime && formatTime(selectedEndTime)}
              </span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <User size={16} className="mr-2 text-gray-400" />
              <span>
                时长：{selectedStartTime && selectedEndTime ? getDurationHours(selectedStartTime, selectedEndTime) : 0} 小时
              </span>
            </div>
          </div>

          {conflictResult.hasConflict && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle size={20} className="text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-800">时间冲突</p>
                  <ul className="mt-1 text-sm text-red-600 list-disc list-inside">
                    {conflictResult.conflictingBookings.map(b => (
                      <li key={b.id}>
                        {formatDateTime(b.startTime)} - {formatTime(b.endTime)}：{b.purpose}
                      </li>
                    ))}
                    {conflictResult.unavailableDates.map(d => (
                      <li key={d.id}>{d.date}：{d.reason}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {conflictMessage && !conflictResult.hasConflict && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle size={20} className="text-yellow-500 mr-2 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">{conflictMessage}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Select
              label="使用部门"
              value={currentUser?.departmentId || ''}
              options={departments.map(d => ({ value: d.id, label: d.name }))}
              disabled
            />
            <Textarea
              label="预约用途"
              placeholder="请输入预约用途..."
              value={purpose}
              onChange={e => setPurpose(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowBookingModal(false)}
            >
              取消
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmitBooking}
              disabled={!purpose || conflictResult.hasConflict}
            >
              确认预约
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="预约成功"
        size="md"
      >
        <div className="py-4">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">预约提交成功</h3>
            <p className="text-gray-500">您的设备预约已成功提交，请按时使用并及时归还</p>
          </div>

          {lastBooking && (
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-4">
                {devices.find(d => d.id === lastBooking.deviceId)?.image && (
                  <img
                    src={devices.find(d => d.id === lastBooking.deviceId)?.image}
                    alt={devices.find(d => d.id === lastBooking.deviceId)?.name}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 mb-2">
                    {devices.find(d => d.id === lastBooking.deviceId)?.name}
                  </h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Calendar size={14} className="mr-2 text-gray-400" />
                      <span>
                        {formatDateTime(lastBooking.startTime)} - {formatTime(lastBooking.endTime)}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Clock size={14} className="mr-2 text-gray-400" />
                      <span>
                        时长：{getDurationHours(lastBooking.startTime, lastBooking.endTime)} 小时
                      </span>
                    </div>
                    <div className="flex items-center">
                      <User size={14} className="mr-2 text-gray-400" />
                      <span>用途：{lastBooking.purpose}</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <StatusBadge status={lastBooking.status} />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowSuccessModal(false)}
            >
              继续预约
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setShowSuccessModal(false);
                navigate('/my-bookings');
              }}
            >
              <ExternalLink size={16} className="mr-2" />
              查看我的预约
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BookingCalendar;
