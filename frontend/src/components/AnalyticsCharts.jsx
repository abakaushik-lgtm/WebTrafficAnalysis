import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ComposedChart,
  Line
} from 'recharts';
import { Monitor, Smartphone, Tablet, Globe, Compass, Cpu } from 'lucide-react';

const COLORS = [
  '#6366f1', // Indigo
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
  '#06b6d4', // Cyan
  '#8b5cf6', // Violet
];

export default function AnalyticsCharts({ charts }) {
  if (!charts || Object.keys(charts).length === 0) {
    return (
      <div className="flex justify-center items-center h-96 text-slate-400">
        No chart data available. Please generate or upload a dataset.
      </div>
    );
  }

  const {
    daily_trend,
    traffic_sources,
    devices,
    landing_pages,
    geo_distribution,
    browsers,
    os_usage,
    hourly_heatmap
  } = charts;

  // Custom tooltips for nice styling
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border border-slate-700 p-3 rounded-xl shadow-xl text-xs text-white">
          <p className="font-semibold mb-1 border-b border-slate-700 pb-1">{label}</p>
          {payload.map((p, i) => (
            <p key={i} className="flex justify-between items-center gap-4 py-0.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                {p.name}:
              </span>
              <span className="font-mono font-bold">
                {typeof p.value === 'number' ? new Intl.NumberFormat().format(p.value) : p.value}
                {p.name.includes('Rate') ? '%' : ''}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Hourly Heatmap Calculations
  const maxHeatmapVal = Math.max(...(hourly_heatmap?.map(h => h.visitors) || [1]));
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Group heatmap list for rendering
  const heatmapGrid = {};
  daysOrder.forEach(day => {
    heatmapGrid[day] = Array(24).fill(0);
  });
  hourly_heatmap?.forEach(item => {
    if (heatmapGrid[item.day]) {
      heatmapGrid[item.day][item.hour] = item.visitors;
    }
  });

  // Heatmap color generator
  const getHeatmapColor = (value) => {
    if (value === 0) return 'bg-slate-100 dark:bg-slate-800/50';
    const ratio = value / maxHeatmapVal;
    if (ratio < 0.15) return 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-900 dark:text-indigo-400';
    if (ratio < 0.35) return 'bg-indigo-150 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-300';
    if (ratio < 0.55) return 'bg-indigo-300 dark:bg-indigo-800/50 text-white';
    if (ratio < 0.75) return 'bg-indigo-500 dark:bg-indigo-700 text-white';
    return 'bg-indigo-600 dark:bg-indigo-600 text-white shadow-xs';
  };

  return (
    <div className="space-y-8">
      {/* Row 1: Daily Traffic Trend */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Traffic Trend Analysis</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Daily breakdown of page views, sessions, and unique visitors</p>
          </div>
          <div className="flex items-center gap-4 mt-3 sm:mt-0 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span className="w-3 h-3 rounded-xs bg-indigo-500" /> Page Views
            </span>
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span className="w-3 h-3 rounded-xs bg-blue-400" /> Unique Visitors
            </span>
          </div>
        </div>
        
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={daily_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="pvColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="uvColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
              <XAxis 
                dataKey="DateStr" 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area name="Page Views" type="monotone" dataKey="page_views" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#pvColor)" />
              <Area name="Unique Visitors" type="monotone" dataKey="unique_visitors" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#uvColor)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Grid for Distribution (Traffic Sources, Devices) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Card A: Traffic Sources (Donut Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs lg:col-span-3 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Compass size={18} className="text-indigo-500" />
              Traffic Acquisition Channels
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Top channels driving sessions on the site</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="h-56 w-56 flex-shrink-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Pie
                    data={traffic_sources}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {traffic_sources?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Total indicator inside donut */}
              <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">Total</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-200">
                  {new Intl.NumberFormat().format(traffic_sources?.reduce((acc, curr) => acc + curr.value, 0) || 0)}
                </span>
              </div>
            </div>
            
            <div className="flex-1 w-full space-y-3">
              {traffic_sources?.map((item, index) => {
                const totalVal = traffic_sources.reduce((a, b) => a + b.value, 0);
                const pct = totalVal > 0 ? ((item.value / totalVal) * 100).toFixed(1) : 0;
                return (
                  <div key={index} className="flex justify-between items-center text-sm p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500 dark:text-slate-400 font-mono text-xs">{new Intl.NumberFormat().format(item.value)}</span>
                      <span className="text-slate-800 dark:text-slate-200 font-bold font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card B: Devices (Pie Chart & Icons) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Monitor size={18} className="text-blue-500" />
              Device Segmentation
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Device breakdown of visiting sessions</p>
          </div>

          <div className="h-44 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie
                  data={devices}
                  cx="50%"
                  cy="50%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {devices?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            {devices?.map((item, index) => {
              const devIcons = {
                "Desktop": Monitor,
                "Mobile": Smartphone,
                "Tablet": Tablet
              };
              const DevIcon = devIcons[item.name] || Monitor;
              const totalVal = devices.reduce((a, b) => a + b.value, 0);
              const pct = totalVal > 0 ? ((item.value / totalVal) * 100).toFixed(0) : 0;
              
              return (
                <div key={index} className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl hover:-translate-y-0.5 transition-transform duration-300">
                  <div className="inline-flex p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-700/50 mb-2">
                    <DevIcon size={16} style={{ color: COLORS[(index + 2) % COLORS.length] }} />
                  </div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.name}</p>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{pct}%</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Landing Pages & Geographic Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Landing Pages (Bar Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Top Landing Pages</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">First page entry statistics (Visits vs Bounce Rate)</p>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                layout="vertical"
                data={landing_pages}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <CartesianGrid stroke="#f1f5f9" className="dark:hidden" horizontal={false} />
                <CartesianGrid stroke="#1e293b" className="hidden dark:block" horizontal={false} />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis 
                  dataKey="Page_Path" 
                  type="category" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false}
                  axisLine={false}
                  width={90}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar name="Visits" dataKey="visits" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={12} />
                <Line name="Bounce Rate (%)" type="monotone" dataKey="bounce_rate" stroke="#f43f5e" strokeWidth={2} dot={{ fill: '#f43f5e', r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Geographic Distribution (Bar Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Globe size={18} className="text-emerald-500" />
                Geographic Visitor Distribution
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Total sessions by country of origin</p>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={geo_distribution}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid stroke="#f1f5f9" className="dark:hidden" vertical={false} />
                <CartesianGrid stroke="#1e293b" className="hidden dark:block" vertical={false} />
                <XAxis dataKey="Country" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} dy={5} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar name="Sessions" dataKey="page_views" fill="#10b981" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 4: Browser/OS & Hourly Activity Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card A: Browser & OS Breakdown (Details Panel) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Cpu size={18} className="text-violet-500" />
              Technology Environment
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">User tech stack breakdowns</p>
          </div>

          <div className="space-y-6">
            {/* Browser Segment */}
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Globe size={12} /> Top Browsers
              </p>
              <div className="space-y-2">
                {browsers?.slice(0, 4).map((b, i) => {
                  const maxVal = browsers[0]?.value || 1;
                  const percent = ((b.value / maxVal) * 100).toFixed(0);
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                        <span>{b.name}</span>
                        <span className="font-semibold">{new Intl.NumberFormat().format(b.value)}</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* OS Segment */}
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Cpu size={12} /> Operating Systems
              </p>
              <div className="space-y-2">
                {os_usage?.slice(0, 4).map((os, i) => {
                  const maxVal = os_usage[0]?.value || 1;
                  const percent = ((os.value / maxVal) * 100).toFixed(0);
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                        <span>{os.name}</span>
                        <span className="font-semibold">{new Intl.NumberFormat().format(os.value)}</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-sky-500 h-1.5 rounded-full transition-all duration-500" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Card B: Hourly Visitor Activity Heatmap */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs lg:col-span-2">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Hourly Visitor Activity Heatmap</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Peak visitor hours based on unique user session timestamps</p>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[650px] space-y-2 select-none">
              {/* Hour scale row */}
              <div className="grid grid-cols-[50px_repeat(24,1fr)] text-[10px] text-slate-400 font-semibold mb-1 text-center">
                <div></div> {/* Day label spacing column */}
                {Array.from({ length: 24 }).map((_, hour) => (
                  <div key={hour} className="py-0.5 font-mono">
                    {hour === 0 ? '12a' : hour === 12 ? '12p' : hour > 12 ? `${hour-12}` : `${hour}`}
                  </div>
                ))}
              </div>

              {/* Data rows */}
              {daysOrder.map((day, idx) => {
                const dayLabelShort = day.substring(0, 3);
                return (
                  <div key={idx} className="grid grid-cols-[50px_repeat(24,1fr)] items-center gap-1.5">
                    {/* Day label */}
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 text-left pr-2 truncate">
                      {dayLabelShort}
                    </div>
                    {/* Heatmap blocks */}
                    {heatmapGrid[day].map((val, hour) => {
                      const percentageColorClass = getHeatmapColor(val);
                      return (
                        <div
                          key={hour}
                          className={`h-7 rounded-[4px] heatmap-cell flex items-center justify-center relative group ${percentageColorClass}`}
                          title={`${day} @ ${hour}:00 - ${val} visitors`}
                        >
                          {/* Inner tiny count visible on hover/zoom or hidden */}
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[9px] font-bold pointer-events-none">
                            {val > 999 ? `${(val/1000).toFixed(1)}k` : val}
                          </span>

                          {/* Hover tooltip absolute fallback */}
                          <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-50">
                            <div className="bg-slate-900 text-white text-[10px] py-1 px-2 rounded-md shadow-lg whitespace-nowrap">
                              {day} {hour}:00 — <strong className="text-indigo-300">{val} visitors</strong>
                            </div>
                            <div className="w-1.5 h-1.5 bg-slate-900 rotate-45 -mt-1" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 mt-4 text-[10px] text-slate-400 font-semibold font-mono">
            <span>Low Traffic</span>
            <span className="w-4 h-3 bg-slate-100 dark:bg-slate-800 rounded-sm" />
            <span className="w-4 h-3 bg-indigo-50 dark:bg-indigo-950/20 rounded-sm" />
            <span className="w-4 h-3 bg-indigo-150 dark:bg-indigo-900/30 rounded-sm" />
            <span className="w-4 h-3 bg-indigo-300 dark:bg-indigo-800/50 rounded-sm" />
            <span className="w-4 h-3 bg-indigo-500 dark:bg-indigo-700 rounded-sm" />
            <span className="w-4 h-3 bg-indigo-600 dark:bg-indigo-600 rounded-sm" />
            <span>High Traffic</span>
          </div>
        </div>
      </div>
    </div>
  );
}
