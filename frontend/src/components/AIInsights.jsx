import React from 'react';
import { 
  Sparkles, 
  AlertTriangle, 
  ArrowUpRight, 
  TrendingUp, 
  HelpCircle,
  Lightbulb,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line
} from 'recharts';

export default function AIInsights({ insights, anomalies, forecast, dailyTrend }) {
  if (!insights || Object.keys(insights).length === 0) {
    return (
      <div className="flex justify-center items-center h-96 text-slate-400">
        AI Insights are currently compiling. Please generate or upload a dataset.
      </div>
    );
  }

  const {
    visitor_growth_pct,
    highest_traffic_day,
    best_source,
    highest_bounce_page,
    new_visitors,
    returning_visitors,
    ai_summary,
    recommendations
  } = insights;

  // Prepare data for the Forecast Chart
  // We want to combine the last 7 days of actual daily trend with the 7 days of forecast.
  const last7DaysActual = dailyTrend?.slice(-7).map(item => ({
    date: item.DateStr,
    actual: item.page_views,
    forecast: null,
    lower: null,
    upper: null
  })) || [];

  const forecastData = forecast?.map(item => ({
    date: item.DateStr,
    actual: null,
    forecast: item.forecasted_page_views,
    lower: item.lower_bound,
    upper: item.upper_bound
  })) || [];

  // Combine them, creating a continuous line (link them together at the transition point)
  if (last7DaysActual.length > 0 && forecastData.length > 0) {
    const lastActual = last7DaysActual[last7DaysActual.length - 1];
    forecastData[0].actual = lastActual.actual; // visual connector
  }

  const combinedForecastChartData = [...last7DaysActual, ...forecastData];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border border-slate-700 p-3 rounded-xl shadow-xl text-xs text-white">
          <p className="font-semibold mb-1 border-b border-slate-700 pb-1">{label}</p>
          {payload.map((p, i) => {
            if (p.value === null || p.value === undefined) return null;
            return (
              <p key={i} className="flex justify-between items-center gap-4 py-0.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color || '#6366f1' }} />
                  {p.name}:
                </span>
                <span className="font-mono font-bold">
                  {new Intl.NumberFormat().format(p.value)} views
                </span>
              </p>
            );
          })}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* AI Summary Block */}
      <div className="bg-gradient-to-br from-indigo-50 via-white to-pink-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border border-indigo-200/50 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Sparkles size={20} className="animate-pulse" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">AI Performance Summary</h3>
        </div>

        <p className="text-sm leading-relaxed text-slate-650 dark:text-slate-300 font-medium">
          {ai_summary}
        </p>

        {/* Small highlights row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-slate-200/50 dark:border-slate-850">
          <div className="bg-white/50 dark:bg-slate-900/30 p-3.5 rounded-xl border border-slate-200/20 dark:border-slate-800/30">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Growth Index</p>
            <p className={`text-lg font-bold flex items-center ${visitor_growth_pct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {visitor_growth_pct >= 0 ? '+' : ''}{visitor_growth_pct}%
              <ArrowUpRight size={16} className="ml-1" />
            </p>
          </div>
          <div className="bg-white/50 dark:bg-slate-900/30 p-3.5 rounded-xl border border-slate-200/20 dark:border-slate-800/30">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Peak Day Volume</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {new Intl.NumberFormat().format(highest_traffic_day.value)}
              <span className="text-[10px] text-slate-500 dark:text-slate-400 ml-1.5 font-normal">({highest_traffic_day.date})</span>
            </p>
          </div>
          <div className="bg-white/50 dark:bg-slate-900/30 p-3.5 rounded-xl border border-slate-200/20 dark:border-slate-800/30">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Best Source</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {best_source.name}
              <span className="text-[10px] text-emerald-500 ml-1.5 font-bold">({best_source.rate}% cr)</span>
            </p>
          </div>
        </div>
      </div>

      {/* Anomalies Panel (If Any Detected) */}
      {anomalies && anomalies.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-rose-200/60 dark:border-rose-950/40 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-650 dark:text-rose-450 border border-rose-100 dark:border-rose-950/20">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Anomalous Traffic Events Detected</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Automated spike and outage detectors flag deviations beyond standard variation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {anomalies.map((anom, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-xl border flex items-start gap-3 transition-colors ${
                  anom.type === 'Spike'
                    ? 'bg-emerald-50/20 dark:bg-emerald-950/5 border-emerald-200/40 dark:border-emerald-950/20'
                    : 'bg-rose-50/20 dark:bg-rose-950/5 border-rose-200/40 dark:border-rose-950/20'
                }`}
              >
                <div className={`p-1.5 rounded-lg text-xs font-extrabold ${
                  anom.type === 'Spike' 
                    ? 'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400' 
                    : 'bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400'
                }`}>
                  {anom.type.toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {anom.date} — {anom.type === 'Spike' ? 'Traffic Surge' : 'Outage / Traffic Drop'}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Logged <span className="font-semibold text-slate-700 dark:text-slate-350">{new Intl.NumberFormat().format(anom.value)}</span> page views. 
                    Normal baseline for this period was around <span className="font-semibold">{new Intl.NumberFormat().format(anom.expected)}</span>.
                    {anom.type === 'Spike' ? ' Surge' : ' Drop'} deviation is{' '}
                    <strong className={anom.type === 'Spike' ? 'text-emerald-600' : 'text-rose-600'}>
                      {anom.deviation_percentage}%
                    </strong>.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            <AlertTriangle size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-750 dark:text-slate-200">No Unusual Traffic Anomalies</h3>
            <p className="text-xs text-slate-450 dark:text-slate-500">Traffic flows match baseline limits without unexpected spikes or drops during this period.</p>
          </div>
        </div>
      )}

      {/* Row: Forecast Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-500" />
              Next Week's Traffic Forecasting Model
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Machine learning seasonal forecasting projection (Holt-Winters double exponential algorithm) with 95% confidence intervals</p>
          </div>
          <div className="flex items-center gap-4 mt-3 sm:mt-0 text-[10px] font-bold">
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Historical
            </span>
            <span className="flex items-center gap-1.5 text-indigo-500">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Forecast
            </span>
            <span className="flex items-center gap-1.5 text-indigo-300">
              <span className="w-2.5 h-2 bg-indigo-200/40 rounded-sm" /> Confidence Interval
            </span>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={combinedForecastChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="forecastArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Confidence Interval Shaded Area */}
              <Area 
                name="Confidence Range"
                type="monotone" 
                dataKey={(row) => row.lower !== null ? [row.lower, row.upper] : null}
                stroke="none" 
                fill="url(#forecastArea)" 
                connectNulls
              />
              
              {/* History Actual Line */}
              <Line 
                name="Actual Views"
                type="monotone" 
                dataKey="actual" 
                stroke="#64748b" 
                strokeWidth={2.5} 
                dot={{ fill: '#64748b', r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
              
              {/* Prediction Forecast Line */}
              <Line 
                name="Forecasted Views"
                type="monotone" 
                dataKey="forecast" 
                stroke="#6366f1" 
                strokeWidth={2.5} 
                strokeDasharray="4 4"
                dot={{ fill: '#6366f1', r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recommendations Cards */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400">
            <Lightbulb size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Actionable Growth Recommendations</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Data-driven UI/UX and campaign improvements to reduce bounce rate and boost conversion</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.map((rec, idx) => (
            <div 
              key={idx} 
              className="p-5 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl hover:shadow-md dark:hover:shadow-indigo-950/10 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 tracking-wider">
                  {rec.category}
                </span>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-150 leading-tight">
                  {rec.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {rec.description}
                </p>
              </div>
              
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                <span>IMPACT: HIGH</span>
                <ArrowUpRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
