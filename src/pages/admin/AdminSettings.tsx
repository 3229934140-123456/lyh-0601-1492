import { Settings as SettingsIcon, Save } from 'lucide-react';
import { useState } from 'react';
import useStore from '@/store/useStore';
import Navbar from '@/components/Navbar';
import AdminSidebar from '@/components/AdminSidebar';
import Button from '@/components/Button';
import Input from '@/components/Input';

const AdminSettings = () => {
  const { settings, updateSettings } = useStore();
  const [formData, setFormData] = useState(settings);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = () => {
    updateSettings(formData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">规则设置</h1>
              <p className="text-gray-500">配置设备预约的系统规则</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <SettingsIcon size={20} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">系统参数设置</h2>
                  <p className="text-sm text-gray-500">调整预约系统的核心参数</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <Input
                  label="最长借用时长（小时）"
                  type="number"
                  min="1"
                  max="168"
                  value={formData.maxBorrowHours}
                  onChange={e => setFormData({ ...formData, maxBorrowHours: Number(e.target.value) })}
                  helper="单次预约的最长时间限制"
                />
                <Input
                  label="最长提前预约天数"
                  type="number"
                  min="1"
                  max="365"
                  value={formData.maxAdvanceDays}
                  onChange={e => setFormData({ ...formData, maxAdvanceDays: Number(e.target.value) })}
                  helper="可提前多少天预约设备"
                />
                <Input
                  label="取消预约时限（小时）"
                  type="number"
                  min="0"
                  max="168"
                  value={formData.cancelBeforeHours}
                  onChange={e => setFormData({ ...formData, cancelBeforeHours: Number(e.target.value) })}
                  helper="预约开始前多少小时可取消"
                />
                <Input
                  label="归还提醒时间（分钟）"
                  type="number"
                  min="5"
                  max="120"
                  value={formData.returnReminderMinutes}
                  onChange={e => setFormData({ ...formData, returnReminderMinutes: Number(e.target.value) })}
                  helper="预约结束前多少分钟提醒"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 mb-2">设置说明</h3>
                <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                  <li>最长借用时长：用户单次预约设备的最大时间跨度</li>
                  <li>最长提前预约天数：用户可以提前多少天进行预约</li>
                  <li>取消预约时限：预约开始前少于该时间则无法取消</li>
                  <li>归还提醒：预约结束前自动提醒用户归还设备</li>
                </ul>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-200">
                <Button onClick={handleSubmit}>
                  <Save size={18} className="mr-2" />
                  保存设置
                </Button>
              </div>
            </div>

            {showSuccess && (
              <div className="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center animate-in slide-in-from-bottom-5">
                <Save size={18} className="mr-2" />
                设置已保存
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminSettings;
