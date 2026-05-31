import { useState, useMemo, useCallback, useEffect } from 'react';
import { Header } from '../components/Header';
import { StatsCard } from '../components/StatsCard';
import { CategoryNav } from '../components/CategoryNav';
import { AppCard } from '../components/AppCard';
import { AppDetailModal } from '../components/AppDetailModal';
import { AdminPanel } from '../components/AdminPanel';
import { applications as mockApplications, categories as mockCategories } from '../data/mockData';
import { fetchApplications, fetchCategories, fetchStatistics, fetchApplicationById, recordUsage, Statistics } from '../lib/api';
import { useAuthStore } from '../contexts/AuthContext';
import { Application, Category } from '../types';

export default function Home() {
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [statistics, setStatistics] = useState<Statistics | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [apps, cats, stats] = await Promise.all([
        fetchApplications(),
        fetchCategories(),
        fetchStatistics(),
      ]);
      setApplications(apps.length > 0 ? apps : mockApplications);
      setCategories(cats.length > 0 ? cats : mockCategories);
      setStatistics(stats);
    } catch (err) {
      console.error('[Home] 加载数据失败:', err);
      setError('加载数据失败，使用本地数据');
      setApplications(mockApplications);
      setCategories(mockCategories);
    } finally {
      setLoading(false);
    }
  }

  const filteredApps = useMemo(() => {
    let result = [...applications];

    if (activeCategory !== 'all') {
      result = result.filter((app) => app.category === activeCategory);
      console.log(`[Filter] 按分类筛选: ${activeCategory}, 筛选后数量: ${result.length}`);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (app) =>
          app.name.toLowerCase().includes(query) ||
          app.description.toLowerCase().includes(query) ||
          app.tags.some((tag: string) => tag.toLowerCase().includes(query))
      );
      console.log(`[Filter] 按关键词搜索: "${searchQuery}", 搜索后数量: ${result.length}`);
    }

    return result;
  }, [applications, activeCategory, searchQuery]);

  const handleSearch = useCallback((query: string) => {
    console.log(`[Search] 用户搜索: "${query}"`);
    setSearchQuery(query);
  }, []);

  const handleCategoryChange = useCallback((categoryId: string) => {
    console.log(`[Category] 用户切换分类: ${categoryId}`);
    setActiveCategory(categoryId);
    setSearchQuery('');
  }, []);

  const handleAppClick = useCallback(async (app: Application) => {
    setSelectedApp(app);
    // 重新获取详情，拿到 myRating
    try {
      const detail = await fetchApplicationById(app.id);
      setSelectedApp(detail);
    } catch {
      // 失败则保留列表中的快照
    }
  }, []);

  const handleUseClick = useCallback(async (app: Application) => {
    try {
      await recordUsage(app.id);
      setApplications(prev =>
        prev.map(a => a.id === app.id ? { ...a, usageCount: a.usageCount + 1 } : a)
      );
    } catch (err) {
      console.error('[UseClick] 记录使用失败:', err);
    }
    window.open(`/app/${app.id}`, '_blank', 'noopener,noreferrer');
  }, []);

  const handleCloseModal = useCallback(() => {
    console.log(`[Modal] 用户关闭应用详情弹窗`);
    setSelectedApp(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onSearch={handleSearch} onOpenAdminPanel={() => setShowAdminPanel(true)} />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-8">
        <StatsCard statistics={statistics} />

        <div className="mt-6">
          
          {error && (
            <div className="mb-4 px-4 py-3 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-sm">
              {error}
            </div>
          )}
          
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              <CategoryNav
                categories={categories}
                activeCategory={activeCategory}
                onCategoryChange={handleCategoryChange}
              />
              
              {filteredApps.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredApps.map((app) => (
                    <AppCard 
                      key={app.id} 
                      app={app} 
                      onClick={() => handleAppClick(app)}
                      onUseClick={() => handleUseClick(app)}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-12 text-center">
                  <div className="text-5xl mb-4">📭</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">暂无应用</h3>
                  <p className="text-gray-500">当前筛选条件下没有找到相关应用</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      
      {selectedApp && (
        <AppDetailModal
          app={selectedApp}
          isOpen={!!selectedApp}
          onClose={handleCloseModal}
          onUseClick={() => handleUseClick(selectedApp)}
          onRatingChange={(appId, avgRating, myRating) => {
            setApplications(prev =>
              prev.map(a => a.id === appId ? { ...a, rating: avgRating, myRating } : a)
            );
            setSelectedApp(prev => prev && prev.id === appId ? { ...prev, rating: avgRating, myRating } : prev);
          }}
        />
      )}
      
      {showAdminPanel && isAdmin && (
        <AdminPanel
          applications={applications}
          categories={categories}
          onApplicationsChange={setApplications}
          onCategoriesChange={setCategories}
          onClose={() => setShowAdminPanel(false)}
        />
      )}
    </div>
  );
}