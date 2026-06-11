import { Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useStore from '@/store/useStore';
import Button from '@/components/Button';

const Login = () => {
  const { users, login } = useStore();
  const navigate = useNavigate();

  const handleLogin = (userId: string) => {
    login(userId);
    navigate('/devices');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-700 rounded-2xl mb-4 shadow-lg">
            <Calendar size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">企业设备预约系统</h1>
          <p className="text-gray-500">请选择您的身份登录</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 space-y-3">
          <p className="text-sm text-gray-500 mb-4">选择登录用户</p>
          {users.map(user => (
            <button
              key={user.id}
              onClick={() => handleLogin(user.id)}
              className="w-full flex items-center p-4 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-12 h-12 rounded-full mr-4"
              />
              <div className="flex-1 text-left">
                <p className="font-medium text-gray-900 group-hover:text-blue-700">{user.name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  user.role === 'admin'
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {user.role === 'admin' ? '管理员' : '员工'}
              </span>
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          演示系统 - 点击任意用户即可登录体验
        </p>
      </div>
    </div>
  );
};

export default Login;
