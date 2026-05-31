import React from 'react';
import { Application } from '../types';
import { IconComponent } from './IconComponent';
import { ArrowRight, Eye } from 'lucide-react';

interface AppCardProps {
  app: Application;
  onClick: () => void;
  onUseClick?: () => void;
}

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toString();
}

export const AppCard = React.memo(function AppCard({ app, onClick, onUseClick }: AppCardProps) {
  const handleUseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log(`[AppCard] 用户点击使用按钮: ${app.name}, 跳转URL: ${app.url}`);
    if (onUseClick) {
      onUseClick();
    }
  };

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 cursor-pointer hover:-translate-y-1"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <IconComponent name={app.icon} size={28} className="text-white" />
        </div>
        <div className="flex items-center gap-1 text-gray-400 text-xs">
          <Eye size={14} />
          <span>{formatNumber(app.usageCount)}</span>
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
        {app.name}
      </h3>

      <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed">
        {app.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {app.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="px-2.5 py-1 bg-blue-50 text-blue-600 text-xs rounded-lg"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <span className="text-xs text-gray-400">{app.categoryName}</span>
        <button
          onClick={handleUseClick}
          className="flex items-center gap-1 text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors"
        >
          使用
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
});