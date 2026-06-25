import React from 'react';
import { 
  Users, 
  Eye, 
  Activity, 
  Clock, 
  Percent, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';

export default function KPICards({ kpis }) {
  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  const formatDuration = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.round(secs % 60);
    return mins > 0 ? `${mins}m ${remainingSecs}s` : `${remainingSecs}s`;
  };

  const cardConfig = [
    {
      title: "Unique Visitors",
      value: formatNumber(kpis.unique_visitors),
      change: "+12.4%",
      isPositive: true,
      icon: Users,
      color: "from-blue-500 to-indigo-500",
      bgLight: "bg-blue-50 dark:bg-blue-950/20",
      textLight: "text-blue-600 dark:text-blue-400"
    },
    {
      title: "Total Hits (Page Views)",
      value: formatNumber(kpis.page_views),
      change: "+18.2%",
      isPositive: true,
      icon: Eye,
      color: "from-purple-500 to-pink-500",
      bgLight: "bg-purple-50 dark:bg-purple-950/20",
      textLight: "text-purple-600 dark:text-purple-400"
    },
    {
      title: "Sessions",
      value: formatNumber(kpis.sessions),
      change: "+14.1%",
      isPositive: true,
      icon: Activity,
      color: "from-emerald-500 to-teal-500",
      bgLight: "bg-emerald-50 dark:bg-emerald-950/20",
      textLight: "text-emerald-600 dark:text-emerald-400"
    },
    {
      title: "Avg. Session Duration",
      value: formatDuration(kpis.avg_session_duration),
      change: "+5.3%",
      isPositive: true,
      icon: Clock,
      color: "from-amber-500 to-orange-500",
      bgLight: "bg-amber-50 dark:bg-amber-950/20",
      textLight: "text-amber-600 dark:text-amber-400"
    },
    {
      title: "Bounce Rate",
      value: `${kpis.bounce_rate}%`,
      change: "-3.2%",
      isPositive: true, // Decreasing bounce rate is positive!
      icon: Percent,
      color: "from-rose-500 to-red-500",
      bgLight: "bg-rose-50 dark:bg-rose-950/20",
      textLight: "text-rose-600 dark:text-rose-400"
    },
    {
      title: "Conversion Rate",
      value: `${kpis.conversion_rate}%`,
      change: "+0.8%",
      isPositive: true,
      icon: TrendingUp,
      color: "from-cyan-500 to-blue-500",
      bgLight: "bg-cyan-50 dark:bg-cyan-950/20",
      textLight: "text-cyan-600 dark:text-cyan-400"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {cardConfig.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <div 
            key={idx}
            className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:hover:shadow-indigo-950/10"
          >
            {/* Background Accent Gradient on Hover */}
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r opacity-80 group-hover:opacity-100 transition-opacity duration-300 from-indigo-500 to-pink-500" />
            
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2.5 rounded-xl ${card.bgLight} ${card.textLight} transition-all duration-300 group-hover:scale-110`}>
                <IconComponent size={20} className="stroke-[2.25]" />
              </div>
              
              <div className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                card.isPositive 
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400' 
                  : 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400'
              }`}>
                {card.isPositive ? <ArrowUpRight size={12} className="mr-0.5" /> : <ArrowDownRight size={12} className="mr-0.5" />}
                {card.change}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate mb-1">
                {card.title}
              </p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight transition-all duration-300 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-pink-600 dark:group-hover:from-indigo-400 dark:group-hover:to-pink-400">
                {card.value}
              </h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}
