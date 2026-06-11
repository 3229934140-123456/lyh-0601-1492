import { Plus, Trash2, CalendarDays } from 'lucide-react';
import { useState } from 'react';
import useStore from '@/store/useStore';
import Navbar from '@/components/Navbar';
import AdminSidebar from '@/components/AdminSidebar';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import Input from '@/components/Input';
import Select from '@/components/Select';
import { formatDate } from '@/utils/dateUtils';

const AdminDates = () => {
  const { unavailableDates, devices, addUnavailableDate, deleteUnavailableDate } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    reason: '',
    deviceId: '',
    isRecurring: false,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [dateToDelete, setDateToDelete] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!formData.date || !formData.reason) return;

    addUnavailableDate({
      date: formData.date,
      reason: formData.reason,
      deviceId: formData.deviceId || undefined,
      isRecurring: formData.isRecurring,
    });

    setShowModal(false);
    setFormData({
      date: '',
      reason: '',
      deviceId: '',
      isRecurring: false,
    });
  };

  const handleDelete = () => {
    if (dateToDelete) {
      deleteUnavailableDate(dateToDelete);
      setShowDeleteConfirm(false);
      setDateToDelete(null);
    }
  };

  const getDeviceName = (deviceId?: string) => {
    if (!deviceId) return '全部设备';
    return devices.find(d => d.id === deviceId)?.name || '未知设备';
  };

  const sortedDates = [...unavailableDates].sort((a, b) =>
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">日期管理</h1>
                <p className="text-gray-500">设置不可预约的日期（节假日、设备维护日等）</p>
              </div>
              <Button onClick={() => setShowModal(true)}>
                <Plus size={18} className="mr-2" />
                新增日期
              </Button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {unavailableDates.length === 0 ? (
                <div className="p-12 text-center">
                  <CalendarDays size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">暂无不可预约日期</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">日期</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">原因</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">适用设备</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">重复</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sortedDates.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                              <CalendarDays size={20} className="text-red-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{formatDate(item.date, 'yyyy年MM月dd日')}</p>
                              <p className="text-xs text-gray-500">{formatDate(item.date, 'EEEE')}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{item.reason}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{getDeviceName(item.deviceId)}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            item.isRecurring
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {item.isRecurring ? '每年重复' : '单次'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => {
                              setDateToDelete(item.id);
                              setShowDeleteConfirm(true);
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="新增不可预约日期"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="日期"
            type="date"
            value={formData.date}
            onChange={e => setFormData({ ...formData, date: e.target.value })}
          />

          <Input
            label="原因"
            placeholder="例如：节假日、设备维护"
            value={formData.reason}
            onChange={e => setFormData({ ...formData, reason: e.target.value })}
          />

          <Select
            label="适用设备"
            value={formData.deviceId}
            onChange={e => setFormData({ ...formData, deviceId: e.target.value })}
            options={[
              { value: '', label: '全部设备' },
              ...devices.filter(d => d.isActive).map(d => ({ value: d.id, label: d.name })),
            ]}
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isRecurring"
              checked={formData.isRecurring}
              onChange={e => setFormData({ ...formData, isRecurring: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <label htmlFor="isRecurring" className="ml-2 text-sm text-gray-700">
              每年重复此日期
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowModal(false)}
            >
              取消
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={!formData.date || !formData.reason}
            >
              添加
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="确认删除"
        size="sm"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 size={32} className="text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">确定要删除此日期吗？</h3>
          <p className="text-gray-500 mb-6">删除后该日期将恢复可预约状态。</p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowDeleteConfirm(false)}
            >
              取消
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleDelete}
            >
              确认删除
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDates;
