import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { fetchApplications } from '@/lib/api';

export default function AppProxy() {
  const { id } = useParams<{ id: string }>();
  const [appUrl, setAppUrl] = useState<string>('');
  const [appName, setAppName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const loadApp = useCallback(async () => {
    if (!id) {
      setError('应用ID不存在');
      setLoading(false);
      return;
    }

    try {
      const apps = await fetchApplications();
      const app = apps.find(a => a.id === id);

      if (!app) {
        setError('应用不存在');
        setLoading(false);
        return;
      }

      setAppUrl(app.url);
      setAppName(app.name);
      setLoading(false);
    } catch {
      setError('加载应用信息失败');
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadApp();
  }, [loadApp]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={40} className="text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-500">正在加载应用...</p>
        </div>
      </div>
    );
  }

  if (error || !appUrl) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-2">{error || '应用URL无效'}</p>
          <p className="text-sm text-gray-400">请关闭此页面返回应用广场</p>
        </div>
      </div>
    );
  }

  return (
    <iframe
      src={appUrl}
      className="fixed inset-0 w-full h-full border-0"
      title={appName}
      allow="camera; microphone; clipboard-write; fullscreen"
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
    />
  );
}
