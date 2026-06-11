import { Plus, Edit2, Trash2, Search, MapPin, Clock } from 'lucide-react';
import { useState, useMemo } from 'react';
import useStore from '@/store/useStore';
import type { Device } from '@/types';
import Navbar from '@/components/Navbar';
import AdminSidebar from '@/components/AdminSidebar';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import Input from '@/components/Input';
import Select from '@/components/Select';
import Textarea from '@/components/Textarea';

const AdminDevices = () => {
  const { devices, deviceTypes, addDevice, updateDevice, deleteDevice, bookings } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    typeId: '',
    image: '',
    location: '',
    description: '',
    usageInstructions: '',
    maxBorrowHours: 8,
    tags: '',
    isActive: true,
  });

  const filteredDevices = useMemo(() => {
    return devices.filter(d =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [devices, searchQuery]);

  const resetForm = () => {
    setFormData({
      name: '',
      typeId: '',
      image: '',
      location: '',
      description: '',
      usageInstructions: '',
      maxBorrowHours: 8,
      tags: '',
      isActive: true,
    });
  };

  const openAddModal = () => {
    resetForm();
    setEditingDevice(null);
    setShowModal(true);
  };

  const openEditModal = (device: Device) => {
    setEditingDevice(device);
    setFormData({
      name: device.name,
      typeId: device.typeId,
      image: device.image,
      location: device.location,
      description: device.description,
      usageInstructions: device.usageInstructions,
      maxBorrowHours: device.maxBorrowHours,
      tags: device.tags.join(', '),
      isActive: device.isActive,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.typeId) return;

    const deviceData = {
      name: formData.name,
      typeId: formData.typeId,
      image: formData.image,
      location: formData.location,
      description: formData.description,
      usageInstructions: formData.usageInstructions,
      maxBorrowHours: formData.maxBorrowHours,
      isActive: formData.isActive,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    if (editingDevice) {
      updateDevice(editingDevice.id, deviceData);
    } else {
      addDevice(deviceData);
    }

    setShowModal(false);
    resetForm();
  };

  const handleDelete = () => {
    if (deviceToDelete) {
      deleteDevice(deviceToDelete);
      setShowDeleteConfirm(false);
      setDeviceToDelete(null);
    }
  };

  const getDeviceBookingsCount = (deviceId: string) => {
    return bookings.filter(b => b.deviceId === deviceId).length;
  };

  const getDeviceTypeName = (typeId: string) => {
    return deviceTypes.find(dt => dt.id === typeId)?.name || '未知类型';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">设备管理</h1>
                <p className="text-gray-500">管理所有可预约的会议设备</p>
              </div>
              <Button onClick={openAddModal}>
                <Plus size={18} className="mr-2" />
                新增设备
              </Button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 mb-6">
              <div className="p-4 border-b border-gray-200">
                <div className="relative">
                  <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="搜索设备名称或描述..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">设备</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">位置</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">最长借用</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">预约次数</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredDevices.map(device => (
                      <tr key={device.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                              {device.image ? (
                                <img src={device.image} alt={device.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                  <MapPin size={16} />
                                </div>
                              )}
                            </div>
                            <div className="ml-3">
                              <p className="font-medium text-gray-900">{device.name}</p>
                              <p className="text-xs text-gray-500 line-clamp-1">{device.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{getDeviceTypeName(device.typeId)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{device.location}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{device.maxBorrowHours}小时</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{getDeviceBookingsCount(device.id)}次</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            device.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {device.isActive ? '启用' : '停用'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => openEditModal(device)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setDeviceToDelete(device.id);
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
              </div>

              {filteredDevices.length === 0 && (
                <div className="p-12 text-center">
                  <Search size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">没有找到设备</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingDevice ? '编辑设备' : '新增设备'}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="设备名称"
              placeholder="请输入设备名称"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
            <Select
              label="设备类型"
              value={formData.typeId}
              onChange={e => setFormData({ ...formData, typeId: e.target.value })}
              options={[
                { value: '', label: '请选择类型' },
                ...deviceTypes.map(dt => ({ value: dt.id, label: dt.name })),
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="存放位置"
              placeholder="请输入存放位置"
              value={formData.location}
              onChange={e => setFormData({ ...formData, location: e.target.value })}
            />
            <Input
              label="最长借用时长（小时）"
              type="number"
              min="1"
              max="168"
              value={formData.maxBorrowHours}
              onChange={e => setFormData({ ...formData, maxBorrowHours: Number(e.target.value) })}
            />
          </div>

          <Input
            label="设备图片URL（可选）"
            placeholder="请输入图片链接"
            value={formData.image}
            onChange={e => setFormData({ ...formData, image: e.target.value })}
          />

          <Input
            label="标签（用逗号分隔）"
            placeholder="例如：高清, 无线, 便携"
            value={formData.tags}
            onChange={e => setFormData({ ...formData, tags: e.target.value })}
          />

          <Textarea
            label="设备描述"
            placeholder="请输入设备描述"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            rows={2}
          />

          <Textarea
            label="使用说明"
            placeholder="请输入设备使用说明"
            value={formData.usageInstructions}
            onChange={e => setFormData({ ...formData, usageInstructions: e.target.value })}
            rows={3}
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
              启用设备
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
              disabled={!formData.name || !formData.typeId}
            >
              {editingDevice ? '保存修改' : '创建设备'}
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
          <h3 className="text-lg font-semibold text-gray-900 mb-2">确定要删除此设备吗？</h3>
          <p className="text-gray-500 mb-6">删除后将无法恢复，相关预约记录将保留。</p>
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

export default AdminDevices;
