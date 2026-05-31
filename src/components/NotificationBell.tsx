import { useState, useEffect, useRef } from 'react';
import { Bell, Megaphone, X, Trash2, Send } from 'lucide-react';
import { useAuthStore } from '../contexts/AuthContext';
import { Announcement } from '../types';
import {
  fetchAnnouncements,
  fetchUnreadCount,
  createAnnouncement,
  deleteAnnouncement,
  markAnnouncementRead,
} from '../lib/api';

export function NotificationBell() {
  const { isAuthenticated, isAdmin } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [unread, setUnread] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [publishing, setPublishing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadData();
  }, [isAuthenticated]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  async function loadData() {
    try {
      const [list, count] = await Promise.all([
        fetchAnnouncements(),
        fetchUnreadCount(),
      ]);
      setAnnouncements(list);
      setUnread(count);
    } catch {
      // silent fail
    }
  }

  async function handleRead(announcement: Announcement) {
    if (!announcement.isRead) {
      try {
        await markAnnouncementRead(announcement.id);
        setAnnouncements(prev => prev.map(a => a.id === announcement.id ? { ...a, isRead: true } : a));
        setUnread(prev => Math.max(0, prev - 1));
      } catch {
        // silent
      }
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setPublishing(true);
    try {
      await createAnnouncement(title, content);
      setTitle('');
      setContent('');
      setShowForm(false);
      await loadData();
    } catch {
      // silent
    } finally {
      setPublishing(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteAnnouncement(id);
      setAnnouncements(prev => prev.filter(a => a.id !== id));
      await loadData();
    } catch {
      // silent
    }
  }

  function formatTime(dateStr: string): string {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => { setOpen(!open); if (!open && isAuthenticated) loadData(); }}
        className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Megaphone size={16} className="text-blue-600" />
              <span className="font-semibold text-gray-900 text-sm">消息通知</span>
              {unread > 0 && (
                <span className="text-xs text-red-500">({unread}条未读)</span>
              )}
            </div>
            {isAdmin && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="text-xs px-2 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                {showForm ? '取消' : '发布'}
              </button>
            )}
          </div>

          {showForm && (
            <form onSubmit={handlePublish} className="p-4 border-b border-gray-100 bg-blue-50/50">
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="公告标题"
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg mb-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="公告内容..."
                rows={2}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg mb-2 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
              />
              <button
                type="submit"
                disabled={publishing || !title.trim() || !content.trim()}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Send size={12} />
                {publishing ? '发布中...' : '发布公告'}
              </button>
            </form>
          )}

          <div className="max-h-80 overflow-y-auto">
            {announcements.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">暂无消息</div>
            ) : (
              announcements.map(a => (
                <div
                  key={a.id}
                  onClick={() => handleRead(a)}
                  className={`px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${
                    !a.isRead ? 'bg-blue-50/30' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {!a.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                        <span className="text-sm font-medium text-gray-900 truncate">{a.title}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.content}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400">{a.publisherName}</span>
                        <span className="text-xs text-gray-300">·</span>
                        <span className="text-xs text-gray-400">{formatTime(a.createdAt)}</span>
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(a.id); }}
                        className="p-1 text-gray-400 hover:text-red-500 rounded flex-shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
