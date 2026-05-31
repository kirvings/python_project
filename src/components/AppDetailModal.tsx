import { useState, useEffect } from 'react';
import { Application } from '../types';
import { IconComponent } from './IconComponent';
import { X, ArrowRight, Star, Clock, Eye, CheckCircle } from 'lucide-react';
import { rateApplication } from '../lib/api';

interface AppDetailModalProps {
  app: Application;
  isOpen: boolean;
  onClose: () => void;
  onUseClick?: () => void;
  onRatingChange?: (appId: string, avgRating: number, myRating: number) => void;
}

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toString();
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}年${m}月${d}日`;
}

export const AppDetailModal = function AppDetailModal({ app, isOpen, onClose, onUseClick, onRatingChange }: AppDetailModalProps) {
  const [hoverStar, setHoverStar] = useState(0);
  const [selectedStar, setSelectedStar] = useState(app.myRating || 0);
  const [ratingSubmitting, setRatingSubmitting] = useState(false);

  useEffect(() => {
    setSelectedStar(app.myRating || 0);
  }, [app.myRating]);

  if (!isOpen) return null;

  const handleUseClick = () => {
    if (onUseClick) {
      onUseClick();
    }
  };

  const handleRate = async (star: number) => {
    if (ratingSubmitting) return;
    setSelectedStar(star);
    setRatingSubmitting(true);
    try {
      const newRating = await rateApplication(app.id, star);
      if (onRatingChange) {
        onRatingChange(app.id, newRating, star);
      }
    } catch {
      setSelectedStar(0);
    } finally {
      setRatingSubmitting(false);
    }
  };

  const displayRating = app.rating != null ? app.rating.toFixed(1) : '-';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>

      <div className="relative bg-white rounded-2xl w-full max-w-xl">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors z-10"
        >
          <X size={18} />
        </button>

        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-t-2xl px-5 py-5 text-white">
          <div className="flex items-start gap-3">
            <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center flex-shrink-0">
              <IconComponent name={app.icon} size={28} className="text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="inline-block px-2.5 py-0.5 bg-white/20 rounded-full text-xs mb-1.5">
                {app.categoryName}
              </span>
              <h2 className="text-xl font-bold mb-1">{app.name}</h2>
              <p className="text-blue-100 text-sm">{app.description}</p>
            </div>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-blue-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-blue-600 mb-0.5">
                <Eye size={14} />
                <span className="text-xl font-bold">{formatNumber(app.usageCount)}</span>
              </div>
              <p className="text-xs text-gray-500">使用次数</p>
            </div>

            <div className="bg-green-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-green-600 mb-0.5">
                <Star size={14} />
                <span className="text-xl font-bold">{displayRating}</span>
              </div>
              <p className="text-xs text-gray-500">用户评分</p>
            </div>

            <div className="bg-purple-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-purple-600 mb-0.5">
                <Clock size={14} />
                <span className="text-sm font-bold">{formatDate(app.createdAt)}</span>
              </div>
              <p className="text-xs text-gray-500">上线时间</p>
            </div>
          </div>

          {/* 星级评分 */}
          <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-100">
            <p className="text-xs font-medium text-amber-800 mb-1.5 text-center">评分</p>
            <div className="flex items-center justify-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRate(star)}
                  onMouseEnter={() => setHoverStar(star)}
                  onMouseLeave={() => setHoverStar(0)}
                  disabled={ratingSubmitting}
                  className="p-0.5 transition-colors"
                >
                  <Star
                    size={24}
                    className={
                      star <= (hoverStar || selectedStar)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-amber-200'
                    }
                  />
                </button>
              ))}
            </div>
            {selectedStar > 0 && (
              <p className="text-xs text-center text-amber-600 mt-1">已评 {selectedStar} 分</p>
            )}
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">功能特性</h3>
            <div className="grid grid-cols-2 gap-2">
              {app.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle size={10} className="text-green-600" />
                  </div>
                  <span className="text-gray-700 text-xs">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">标签</h3>
            <div className="flex flex-wrap gap-1.5">
              {app.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <button
            onClick={handleUseClick}
            className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-600/30"
          >
            立即使用
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
