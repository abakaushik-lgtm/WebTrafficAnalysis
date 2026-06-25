import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, Clock } from 'lucide-react';

export default function DataTable({ records }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState('Timestamp');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Search logic: filter rows where any string field contains searchTerm
  const filteredRecords = records.filter(row => {
    const term = searchTerm.toLowerCase();
    if (!term) return true;
    return (
      row.Visitor_ID.toLowerCase().includes(term) ||
      row.Session_ID.toLowerCase().includes(term) ||
      row.Page_Path.toLowerCase().includes(term) ||
      row.Traffic_Source.toLowerCase().includes(term) ||
      row.Device.toLowerCase().includes(term) ||
      row.Country.toLowerCase().includes(term) ||
      row.Browser.toLowerCase().includes(term) ||
      row.OS.toLowerCase().includes(term)
    );
  });

  // Sort logic
  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc'); // Default to descending
    }
    setCurrentPage(1); // Reset to page 1 on sort change
  };

  const sortedRecords = [...filteredRecords].sort((a, b) => {
    let aVal = a[sortColumn];
    let bVal = b[sortColumn];

    if (sortColumn === 'Duration') {
      aVal = Number(aVal);
      bVal = Number(bVal);
    } else {
      aVal = String(aVal).toLowerCase();
      bVal = String(bVal).toLowerCase();
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination logic
  const totalRecords = sortedRecords.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalRecords);
  const paginatedRecords = sortedRecords.slice(startIndex, endIndex);

  const getSourceBadgeClass = (source) => {
    switch (source) {
      case 'Organic Search':
        return 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30';
      case 'Direct':
        return 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30';
      case 'Referral':
        return 'bg-cyan-50 dark:bg-cyan-950/30 text-cyan-600 dark:text-cyan-400 border border-cyan-100 dark:border-cyan-900/30';
      case 'Social Media':
        return 'bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30';
      case 'Paid Ads':
        return 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30';
      default:
        return 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  };

  const getDeviceBadgeClass = (device) => {
    switch (device) {
      case 'Desktop':
        return 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400';
      case 'Mobile':
        return 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400';
      default:
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400';
    }
  };

  const formatDuration = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.round(secs % 60);
    return mins > 0 ? `${mins}m ${remainingSecs}s` : `${remainingSecs}s`;
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-xs overflow-hidden transition-all duration-300">
      
      {/* Search Header */}
      <div className="p-5 border-b border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Visitor Logs Explorer</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">View and inspect raw traffic database lines (showing up to 1000 filtered rows)</p>
        </div>
        
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Search visitor logs..."
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-700 dark:text-slate-300"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 dark:bg-slate-800/20 border-b border-slate-200/60 dark:border-slate-800/60 text-slate-500 dark:text-slate-400 text-xs font-bold select-none">
              <th className="p-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors" onClick={() => handleSort('Timestamp')}>
                <div className="flex items-center gap-1">
                  <span>Timestamp</span>
                  <ArrowUpDown size={12} className="opacity-80" />
                </div>
              </th>
              <th className="p-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors" onClick={() => handleSort('Visitor_ID')}>
                <div className="flex items-center gap-1">
                  <span>Visitor ID</span>
                  <ArrowUpDown size={12} className="opacity-80" />
                </div>
              </th>
              <th className="p-4">Page Path</th>
              <th className="p-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors" onClick={() => handleSort('Traffic_Source')}>
                <div className="flex items-center gap-1">
                  <span>Traffic Source</span>
                  <ArrowUpDown size={12} className="opacity-80" />
                </div>
              </th>
              <th className="p-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors" onClick={() => handleSort('Device')}>
                <div className="flex items-center gap-1">
                  <span>Device</span>
                  <ArrowUpDown size={12} className="opacity-80" />
                </div>
              </th>
              <th className="p-4">Country</th>
              <th className="p-4">Tech Details</th>
              <th className="p-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors" onClick={() => handleSort('Duration')}>
                <div className="flex items-center gap-1 justify-end">
                  <span>Duration</span>
                  <ArrowUpDown size={12} className="opacity-80" />
                </div>
              </th>
              <th className="p-4 text-center">Status Flags</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50 text-xs text-slate-700 dark:text-slate-350">
            {paginatedRecords.length > 0 ? (
              paginatedRecords.map((row, idx) => (
                <tr 
                  key={idx} 
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors duration-150"
                >
                  <td className="p-4 whitespace-nowrap font-mono text-slate-500 dark:text-slate-400">
                    {row.Timestamp}
                  </td>
                  <td className="p-4 whitespace-nowrap font-bold text-indigo-600 dark:text-indigo-400">
                    {row.Visitor_ID}
                    {row.Is_New_Visitor === 1 && (
                      <span className="ml-1.5 inline-block text-[9px] font-extrabold px-1 rounded-sm bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 uppercase tracking-wide">New</span>
                    )}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <code className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md text-[11px] text-slate-800 dark:text-slate-300 font-mono">
                      {row.Page_Path}
                    </code>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${getSourceBadgeClass(row.Traffic_Source)}`}>
                      {row.Traffic_Source}
                    </span>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${getDeviceBadgeClass(row.Device)}`}>
                      {row.Device}
                    </span>
                  </td>
                  <td className="p-4 whitespace-nowrap font-semibold">
                    {row.Country}
                  </td>
                  <td className="p-4 whitespace-nowrap text-slate-400">
                    {row.Browser} / {row.OS}
                  </td>
                  <td className="p-4 whitespace-nowrap text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {row.Duration === 0 ? (
                      <span className="text-slate-400">-</span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} className="text-slate-400" />
                        {formatDuration(row.Duration)}
                      </span>
                    )}
                  </td>
                  <td className="p-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {row.Bounce === 1 && (
                        <span className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 font-bold px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wide border border-red-100/50 dark:border-red-900/30">
                          Bounced
                        </span>
                      )}
                      {row.Converted === 1 && (
                        <span className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider border border-emerald-200/50 dark:border-emerald-900/30 animate-pulse">
                          Converted
                        </span>
                      )}
                      {row.Bounce === 0 && row.Converted === 0 && (
                        <span className="text-slate-400 font-mono text-[10px]">Active</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="text-center p-8 text-slate-400 dark:text-slate-500">
                  No records match the current filters or search term.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-800/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span>Show</span>
          <select 
            value={pageSize} 
            onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {[10, 25, 50, 100].map(sz => (
              <option key={sz} value={sz}>{sz} rows</option>
            ))}
          </select>
          <span>of {totalRecords} records</span>
          {searchTerm && <span>(filtered from {records.length})</span>}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
          <span>Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
