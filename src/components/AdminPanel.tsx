import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { Plus, Edit2, Trash2, X, Save, Users, FolderOpen } from 'lucide-react';
import { Application, Category } from '../types';
import { addApplication, updateApplication, deleteApplication, addCategory, updateCategory, deleteCategory, fetchCategories } from '../lib/api';
import { IconComponent } from './IconComponent';

interface AdminPanelProps {
  applications: Application[];
  categories: Category[];
  onApplicationsChange: Dispatch<SetStateAction<Application[]>>;
  onCategoriesChange: Dispatch<SetStateAction<Category[]>>;
  onClose: () => void;
}

interface AppFormData {
  name: string;
  description: string;
  icon: string;
  category: string;
  categoryName: string;
  url: string;
  tags: string;
  features: string;
  createdAt: string;
  sortOrder: string;
}

interface CategoryFormData {
  name: string;
  icon: string;
  sortOrder: string;
}

const AVAILABLE_ICONS = [
  'FileCheck', 'FileSpreadsheet', 'UserCheck', 'Receipt', 'Stamp',
  'PieChart', 'BarChart3', 'TrendingUp', 'MessageSquare', 'Compass',
  'Headphones', 'Activity', 'Stethoscope', 'Search', 'ShieldAlert',
  'Grid3X3', 'FileText', 'Zap', 'Users', 'Settings', 'FolderOpen',
];

type TabType = 'applications' | 'categories';

export function AdminPanel({ applications, categories, onApplicationsChange, onCategoriesChange, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('applications');
  
  const [isAddingApp, setIsAddingApp] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [appFormData, setAppFormData] = useState<AppFormData>({
    name: '',
    description: '',
    icon: 'FileText',
    category: '',
    categoryName: '',
    url: '',
    tags: '',
    features: '',
    createdAt: new Date().toISOString().split('T')[0],
    sortOrder: '0',
  });
  const [appError, setAppError] = useState('');

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryFormData, setCategoryFormData] = useState<CategoryFormData>({
    name: '',
    icon: 'FolderOpen',
    sortOrder: '0',
  });
  const [categoryError, setCategoryError] = useState('');

  useEffect(() => {
    if (categories.length > 0 && !appFormData.category) {
      const firstCategory = categories.find(c => c.id !== 'all');
      if (firstCategory) {
        setAppFormData(prev => ({
          ...prev,
          category: firstCategory.id,
          categoryName: firstCategory.name,
        }));
      }
    }
  }, [categories]);

  const handleAppInputChange = (field: keyof AppFormData, value: string) => {
    setAppFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'category') {
      const category = categories.find(c => c.id === value);
      setAppFormData(prev => ({ ...prev, categoryName: category?.name || '' }));
    }
  };

  const handleAppSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppError('');

    if (!appFormData.name || !appFormData.description || !appFormData.url) {
      setAppError('请填写必填字段（名称、描述、URL）');
      return;
    }

    try {
      const appData = {
        ...appFormData,
        tags: appFormData.tags.split(',').map(t => t.trim()).filter(Boolean),
        features: appFormData.features.split(',').map(t => t.trim()).filter(Boolean),
        sortOrder: parseInt(appFormData.sortOrder) || 0,
      };

      if (editingApp) {
        await updateApplication(editingApp.id, appData);
        onApplicationsChange(prev =>
          prev.map(a => a.id === editingApp.id ? { ...a, ...appData } as Application : a)
        );
        // 刷新分类计数（分类可能已变更）
        const updatedCategories = await fetchCategories();
        onCategoriesChange(updatedCategories);
      } else {
        const newId = await addApplication(appData as Omit<Application, 'id'>);
        onApplicationsChange(prev => [
          ...prev,
          { ...appData, id: newId, usageCount: 0, createdAt: new Date().toISOString().split('T')[0] } as Application,
        ]);
        const updatedCategories = await fetchCategories();
        onCategoriesChange(updatedCategories);
      }

      resetAppForm();
    } catch (err) {
      setAppError('操作失败，请重试');
    }
  };

  const handleDeleteApp = async (appId: string) => {
    if (!confirm('确定要删除这个应用吗？')) return;

    try {
      await deleteApplication(appId);
      onApplicationsChange(prev => prev.filter(a => a.id !== appId));
      const updatedCategories = await fetchCategories();
      onCategoriesChange(updatedCategories);
    } catch (err) {
      alert('删除失败，请重试');
    }
  };

  const resetAppForm = () => {
    setAppFormData({
      name: '',
      description: '',
      icon: 'FileText',
      category: categories.find(c => c.id !== 'all')?.id || '',
      categoryName: categories.find(c => c.id !== 'all')?.name || '',
      url: '',
      tags: '',
      features: '',
      createdAt: new Date().toISOString().split('T')[0],
      sortOrder: '0',
    });
    setIsAddingApp(false);
    setEditingApp(null);
    setAppError('');
  };

  const startEditApp = (app: Application) => {
    setEditingApp(app);
    setAppFormData({
      name: app.name,
      description: app.description,
      icon: app.icon,
      category: app.category,
      categoryName: app.categoryName,
      url: app.url,
      tags: Array.isArray(app.tags) ? app.tags.join(', ') : '',
      features: Array.isArray(app.features) ? app.features.join(', ') : '',
      createdAt: app.createdAt ? app.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
      sortOrder: String(app.sortOrder ?? 0),
    });
  };

  const handleCategoryInputChange = (field: keyof CategoryFormData, value: string) => {
    setCategoryFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryError('');

    if (!categoryFormData.name || !categoryFormData.icon) {
      setCategoryError('请填写分类名称和选择图标');
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          ...categoryFormData,
          sortOrder: parseInt(categoryFormData.sortOrder) || 0,
        });
        const oldName = editingCategory.name;
        const newName = categoryFormData.name;

        // 同步更新分类列表
        onCategoriesChange(prev =>
          prev.map(c => c.id === editingCategory.id ? {
            ...c,
            name: categoryFormData.name,
            icon: categoryFormData.icon,
            sortOrder: parseInt(categoryFormData.sortOrder) || 0,
          } as Category : c)
        );

        // 同步更新所有使用该分类的应用的 categoryName
        if (newName !== oldName) {
          onApplicationsChange(prev =>
            prev.map(a => a.category === editingCategory.id ? { ...a, categoryName: newName } as Application : a)
          );
        }
      } else {
        const newId = await addCategory({
          name: categoryFormData.name,
          icon: categoryFormData.icon,
          sortOrder: parseInt(categoryFormData.sortOrder) || 0,
        });
        const newCategory: Category = {
          id: newId,
          name: categoryFormData.name,
          icon: categoryFormData.icon,
          count: 0,
          sortOrder: parseInt(categoryFormData.sortOrder) || 0,
        };
        onCategoriesChange(prev => [...prev, newCategory]);
      }

      resetCategoryForm();
    } catch (err) {
      setCategoryError('操作失败，请重试');
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('确定要删除这个分类吗？删除后该分类下的应用将保留但分类名称会消失。')) return;

    try {
      await deleteCategory(categoryId);
      onCategoriesChange(prev => prev.filter(c => c.id !== categoryId));
    } catch (err: any) {
      alert(err.message || '删除失败，请重试');
    }
  };

  const resetCategoryForm = () => {
    setCategoryFormData({
      name: '',
      icon: 'FolderOpen',
      sortOrder: '0',
    });
    setIsAddingCategory(false);
    setEditingCategory(null);
    setCategoryError('');
  };

  const startEditCategory = (category: Category) => {
    if (category.id === 'all') {
      alert('不能编辑"全部应用"分类');
      return;
    }
    setEditingCategory(category);
    setCategoryFormData({
      name: category.name,
      icon: category.icon,
      sortOrder: String(category.sortOrder ?? 0),
    });
  };

  const editableCategories = categories.filter(c => c.id !== 'all');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">管理面板</h2>
              <p className="text-sm text-gray-500">管理应用和分类</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('applications')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'applications'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            应用管理
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'categories'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            分类管理
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {activeTab === 'applications' ? (
            <>
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => {
                    resetAppForm();
                    setIsAddingApp(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus size={18} />
                  <span>添加应用</span>
                </button>
              </div>

              {isAddingApp || editingApp ? (
                <form onSubmit={handleAppSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">应用名称 *</label>
                      <input
                        type="text"
                        value={appFormData.name}
                        onChange={(e) => handleAppInputChange('name', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="输入应用名称"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                      <select
                        value={appFormData.category}
                        onChange={(e) => handleAppInputChange('category', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {categories.filter(c => c.id !== 'all').map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">图标</label>
                      <select
                        value={appFormData.icon}
                        onChange={(e) => handleAppInputChange('icon', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {AVAILABLE_ICONS.map(icon => (
                          <option key={icon} value={icon}>{icon}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">跳转URL *</label>
                      <input
                        type="text"
                        value={appFormData.url}
                        onChange={(e) => handleAppInputChange('url', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="如 /tax/vat-return"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">应用描述 *</label>
                      <textarea
                        value={appFormData.description}
                        onChange={(e) => handleAppInputChange('description', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        placeholder="输入应用描述"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">上线时间</label>
                      <input
                        type="date"
                        value={appFormData.createdAt}
                        onChange={(e) => handleAppInputChange('createdAt', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">排序序号</label>
                      <input
                        type="number"
                        value={appFormData.sortOrder}
                        onChange={(e) => handleAppInputChange('sortOrder', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="越小越靠前"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">标签（逗号分隔）</label>
                      <input
                        type="text"
                        value={appFormData.tags}
                        onChange={(e) => handleAppInputChange('tags', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="标签1, 标签2, 标签3"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">功能特性（逗号分隔）</label>
                      <input
                        type="text"
                        value={appFormData.features}
                        onChange={(e) => handleAppInputChange('features', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="功能1, 功能2, 功能3"
                      />
                    </div>
                  </div>

                  {appError && (
                    <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                      {appError}
                    </div>
                  )}

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={resetAppForm}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Save size={18} />
                      <span>{editingApp ? '保存修改' : '添加应用'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">序号</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">应用名称</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">分类</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">URL</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">使用次数</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map(app => (
                        <tr key={app.id} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-600">{app.sortOrder ?? 0}</td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-900">{app.name}</div>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{app.categoryName}</td>
                          <td className="py-3 px-4 text-gray-600 text-sm">{app.url}</td>
                          <td className="py-3 px-4 text-gray-600">{app.usageCount}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => startEditApp(app)}
                                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="编辑"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteApp(app.id)}
                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="删除"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {applications.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-gray-400">暂无应用</div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => {
                    resetCategoryForm();
                    setIsAddingCategory(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus size={18} />
                  <span>添加分类</span>
                </button>
              </div>

              {isAddingCategory || editingCategory ? (
                <form onSubmit={handleCategorySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">分类名称 *</label>
                      <input
                        type="text"
                        value={categoryFormData.name}
                        onChange={(e) => handleCategoryInputChange('name', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="输入分类名称"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">图标</label>
                      <select
                        value={categoryFormData.icon}
                        onChange={(e) => handleCategoryInputChange('icon', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {AVAILABLE_ICONS.map(icon => (
                          <option key={icon} value={icon}>
                            <span className="inline-flex items-center gap-2">
                              <IconComponent name={icon} size={16} />
                              {icon}
                            </span>
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">排序序号</label>
                      <input
                        type="number"
                        value={categoryFormData.sortOrder}
                        onChange={(e) => handleCategoryInputChange('sortOrder', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="越小越靠前"
                        min="0"
                      />
                    </div>
                  </div>

                  {categoryError && (
                    <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                      {categoryError}
                    </div>
                  )}

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={resetCategoryForm}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Save size={18} />
                      <span>{editingCategory ? '保存修改' : '添加分类'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">序号</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">分类名称</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">图标</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">应用数量</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {editableCategories.map(category => (
                        <tr key={category.id} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-600">{category.sortOrder ?? 0}</td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-900">{category.name}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <IconComponent name={category.icon} size={18} />
                              <span className="text-sm text-gray-600">{category.icon}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{category.count}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => startEditCategory(category)}
                                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="编辑"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(category.id)}
                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="删除"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {editableCategories.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-gray-400">暂无自定义分类</div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
