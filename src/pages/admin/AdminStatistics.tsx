import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import useStore from '@/store/useStore';
import AdminSidebar from '@/components/AdminSidebar';
import {
  calculateDeviceStatistics,
  calculateDepartmentStatistics,
  getTopDevices,
  getTopDepartments,
} from '@/utils/statistics';
import Select from '@/components/Select';

const COLORS = ['#1E40AF', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];

const AdminStatistics = () => {
  const { devices, bookings, departments } = useStore();
  const [statsType, setStatsType] = useState<'device' | 'department'>('device');
  const [timeRange, setTimeRange] = useState<'7' | '30' | '90'>('30');

  const filteredBookings = useMemo(() => {
    const days = parseInt(timeRange);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return bookings.filter((b) => new Date(b.startTime) >= cutoff);
  }, [bookings, timeRange]);

  const deviceStats = useMemo(
    () => calculateDeviceStatistics(devices, filteredBookings),
    [devices, filteredBookings]
  );

  const departmentStats = useMemo(
    () => calculateDepartmentStatistics(departments, filteredBookings),
    [departments, filteredBookings]
  );

  const topDevices = useMemo(() => getTopDevices(deviceStats, 5), [deviceStats]);
  const topDepartments = useMemo(
    () => getTopDepartments(departmentStats, 5),
    [departmentStats]
  );

  const totalStats = useMemo(() => {
    const totalBookings = filteredBookings.filter(
      (b) => b.status !== 'cancelled'
    ).length;
    const totalHours = deviceStats.reduce((sum, d) => sum + d.totalHours, 0);
    const avgUtilization =
      deviceStats.length > 0
        ? Math.round(
            deviceStats.reduce((sum, d) => sum + d.utilizationRate, 0) /
              deviceStats.length
          )
        : 0;
    const activeDevices = devices.filter((d) => d.isActive).length;

    return { totalBookings, totalHours, avgUtilization, activeDevices };
  }, [filteredBookings, deviceStats, devices]);

  const barData =
    statsType === 'device'
      ? topDevices.map((d) => ({
          name: d.deviceName,
          预约次数: d.totalBookings,
          使用时长: d.totalHours,
        }))
      : topDepartments.map((d) => ({
          name: d.departmentName,
          预约次数: d.totalBookings,
          使用时长: d.totalHours,
        }));

  const pieData =
    statsType === 'device'
      ? topDevices.map((d) => ({
          name: d.deviceName,
          value: d.totalBookings,
        }))
      : topDepartments.map((d) => ({
          name: d.departmentName,
          value: d.totalBookings,
        }));

  return (
    <div className="flex">
      <AdminSidebar />
      <div className="flex-1 p-6 bg-gray-50">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">数据统计</h1>
          <p className="text-gray-600">查看设备和部门的使用频率统计</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">总预约次数</div>
            <div className="text-3xl font-bold text-blue-700">
              {totalStats.totalBookings}
            </div>
            <div className="text-xs text-gray-400 mt-1">近 {timeRange} 天</div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">总使用时长</div>
            <div className="text-3xl font-bold text-green-600">
              {totalStats.totalHours.toFixed(1)}
              <span className="text-lg ml-1">小时</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">近 {timeRange} 天</div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">平均使用率</div>
            <div className="text-3xl font-bold text-orange-500">
              {totalStats.avgUtilization}
              <span className="text-lg ml-1">%</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">基于30天工作日</div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">可用设备数</div>
            <div className="text-3xl font-bold text-purple-600">
              {totalStats.activeDevices}
              <span className="text-lg ml-1">台</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">当前可预约</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <Select
            label="统计类型"
            value={statsType}
            onChange={(e) =>
              setStatsType(e.target.value as 'device' | 'department')
            }
            options={[
              { value: 'device', label: '按设备统计' },
              { value: 'department', label: '按部门统计' },
            ]}
            className="w-48"
          />
          <Select
            label="时间范围"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as '7' | '30' | '90')}
            options={[
              { value: '7', label: '最近7天' },
              { value: '30', label: '最近30天' },
              { value: '90', label: '最近90天' },
            ]}
            className="w-48"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {statsType === 'device' ? '设备使用排行' : '部门使用排行'}
              <span className="text-sm font-normal text-gray-500 ml-2">
                (柱状图)
              </span>
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="预约次数" fill="#1E40AF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="使用时长" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {statsType === 'device' ? '设备使用占比' : '部门使用占比'}
              <span className="text-sm font-normal text-gray-500 ml-2">(饼图)</span>
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              {statsType === 'device' ? '设备详细统计' : '部门详细统计'}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {statsType === 'device' ? '设备名称' : '部门名称'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    预约次数
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    使用时长(小时)
                  </th>
                  {statsType === 'device' && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      使用率
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(statsType === 'device' ? deviceStats : departmentStats).map(
                  (item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {statsType === 'device'
                          ? (item as any).deviceName
                          : (item as any).departmentName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.totalBookings}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.totalHours}
                      </td>
                      {statsType === 'device' && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{
                                  width: `${(item as any).utilizationRate}%`,
                                }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">
                              {(item as any).utilizationRate}%
                            </span>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStatistics;
