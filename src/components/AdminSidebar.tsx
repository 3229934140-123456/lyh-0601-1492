import { LayoutDashboard, Settings, CalendarDays, ClipboardList, BarChart3 } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const AdminSidebar = () => {
  const navItems = [
    { path: '/admin/devices', label: '设备管理', icon: LayoutDashboard },
    { path: '/admin/settings', label: '规则设置', icon: Settings },
    { path: '/admin/dates', label: '日期管理', icon: CalendarDays },
    { path: '/admin/bookings', label: '预约管理', icon: ClipboardList },
    { path: '/admin/statistics', label: '数据统计', icon: BarChart3 },
  ];

  return (
    <div className="w-56 bg-white border-r border-gray-200 min-h-[calc(100vh-64px)]">
      <nav className="p-4 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'text-blue-700 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              )
            }
          >
            <item.icon size={18} className="mr-3" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default AdminSidebar;
