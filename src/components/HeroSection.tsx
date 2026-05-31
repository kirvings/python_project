import { Sparkles, ChevronRight } from 'lucide-react';

export function HeroSection() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-3xl p-8 md:p-12">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50"></div>
      
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400 rounded-full blur-[128px] opacity-20"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-400 rounded-full blur-[128px] opacity-20"></div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full">
            <Sparkles size={14} className="text-yellow-300" />
            <span className="text-white text-sm font-medium">智能税务服务</span>
          </div>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
          AI赋能税务
          <br />
          <span className="text-blue-200">智慧办税新体验</span>
        </h1>
        
        <p className="text-blue-100 text-lg mb-8 max-w-xl">
          汇聚各类税务AI应用，为税务工作人员提供智能化、高效化的服务工具，助力数字化税务转型。
        </p>
        
        <button className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-700 rounded-xl font-semibold hover:bg-blue-50 transition-colors shadow-lg">
          探索应用
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}