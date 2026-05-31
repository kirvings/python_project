import { AppWindow, Users, Activity, Zap } from 'lucide-react';

interface Statistics {
  totalApps: number;
  activeUsers: number;
  totalUsages: number;
  tokenCount: number;
  satisfaction: number;
}

interface StatsCardProps {
  statistics?: Statistics;
}

function formatNumber(num: number): string {
  if (num >= 100000000) {
    return (num / 100000000).toFixed(1) + '亿';
  }
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toString();
}

export function StatsCard({ statistics }: StatsCardProps) {
  const stats = [
    { icon: AppWindow, value: statistics ? formatNumber(statistics.totalApps) : '12', label: 'AI应用', color: 'text-blue-500', bg: 'bg-blue-50' },
    { icon: Users, value: statistics ? formatNumber(statistics.activeUsers) : '3.2万', label: '活跃用户', color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { icon: Activity, value: statistics ? formatNumber(statistics.totalUsages) : '128万', label: '使用次数', color: 'text-purple-500', bg: 'bg-purple-50' },
    { icon: Zap, value: statistics ? formatNumber(statistics.tokenCount) : '1.9亿', label: 'Token消耗', color: 'text-amber-500', bg: 'bg-amber-50' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-gray-50">
        {stats.map((stat) => (
          <div key={stat.label} className="px-4 py-4 flex items-center justify-center gap-3">
            <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <stat.icon size={18} className={stat.color} />
            </div>
            <div>
              <div className="text-lg font-bold text-gray-900 leading-tight">{stat.value}</div>
              <div className="text-xs text-gray-400">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
