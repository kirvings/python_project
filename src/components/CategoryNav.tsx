import React from 'react';
import { Category } from '../types';
import { IconComponent } from './IconComponent';

interface CategoryNavProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export const CategoryNav = React.memo(function CategoryNav({ categories, activeCategory, onCategoryChange }: CategoryNavProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onCategoryChange(category.id)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all duration-300 ${
            activeCategory === category.id
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-600 border border-gray-100'
          }`}
        >
          <IconComponent name={category.icon} size={18} />
          <span className="text-sm font-medium">{category.name}</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              activeCategory === category.id
                ? 'bg-white/20 text-white'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {category.count}
          </span>
        </button>
      ))}
    </div>
  );
});