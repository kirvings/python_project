import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, Menu, X, Settings, LogOut, LogIn } from 'lucide-react';
import { NotificationBell } from './NotificationBell';
import { useAuthStore } from '../contexts/AuthContext';

interface HeaderProps {
  onSearch: (query: string) => void;
  onOpenAdminPanel: () => void;
}

export function Header({ onSearch, onOpenAdminPanel }: HeaderProps) {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, user, logout } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch(value);
  };

  const roleLabel = user?.role === 'admin' ? '管理员' : '税务人员';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-blue-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">AI</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-gray-900">佛税智汇</h1>
              <p className="text-xs text-gray-500">佛山市税务局智能服务平台</p>
            </div>
          </div>

          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={handleInputChange}
                placeholder="搜索AI应用..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NotificationBell />

            {isAdmin && (
              <button
                onClick={onOpenAdminPanel}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Settings size={16} />
                <span className="text-sm font-medium">管理应用</span>
              </button>
            )}

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2">
                <button className="flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User size={16} className="text-blue-600" />
                  </div>
                  <span className="text-sm font-medium">{user?.displayName}</span>
                  <span className="text-xs text-gray-400">({roleLabel})</span>
                </button>
                <button
                  onClick={() => logout()}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="退出登录"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <LogIn size={16} />
                <span className="text-sm font-medium">登录</span>
              </button>
            )}

            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={handleInputChange}
                placeholder="搜索AI应用..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {isAdmin && (
              <button
                onClick={onOpenAdminPanel}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg w-full mb-2"
              >
                <Settings size={16} />
                <span className="text-sm font-medium">管理应用</span>
              </button>
            )}

            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2 text-gray-700 w-full mb-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User size={16} className="text-blue-600" />
                  </div>
                  <span className="text-sm font-medium">{user?.displayName}</span>
                  <span className="text-xs text-gray-400">({roleLabel})</span>
                </div>
                <button
                  onClick={() => logout()}
                  className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg w-full"
                >
                  <LogOut size={16} />
                  <span className="text-sm font-medium">退出登录</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg w-full"
              >
                <LogIn size={16} />
                <span className="text-sm font-medium">登录</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
