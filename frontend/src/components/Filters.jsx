import React, { useState, useEffect } from 'react';
import { Filter, Calendar, RotateCcw, ChevronDown, Check } from 'lucide-react';

export default function Filters({ availableFilters, onFilterChange }) {
  const { sources, devices, countries, date_range } = availableFilters || {
    sources: [],
    devices: [],
    countries: [],
    date_range: { min: '', max: '' }
  };

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Selected values lists
  const [selectedSources, setSelectedSources] = useState([]);
  const [selectedDevices, setSelectedDevices] = useState([]);
  const [selectedCountries, setSelectedCountries] = useState([]);

  // Dropdown states
  const [activeDropdown, setActiveDropdown] = useState(null);

  // Sync date ranges when defaults load from backend
  useEffect(() => {
    if (date_range?.min) {
      setStartDate(date_range.min.split(' ')[0]);
    }
    if (date_range?.max) {
      setEndDate(date_range.max.split(' ')[0]);
    }
  }, [date_range]);

  const toggleDropdown = (dropdownName) => {
    setActiveDropdown(activeDropdown === dropdownName ? null : dropdownName);
  };

  // Close dropdowns on clicking outside
  useEffect(() => {
    const handleOutsideClick = () => setActiveDropdown(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleListToggle = (item, selectedList, setSelectedList) => {
    if (selectedList.includes(item)) {
      setSelectedList(selectedList.filter(i => i !== item));
    } else {
      setSelectedList([...selectedList, item]);
    }
  };

  const applyFilters = () => {
    onFilterChange({
      start_date: startDate ? `${startDate} 00:00:00` : null,
      end_date: endDate ? `${endDate} 23:59:59` : null,
      sources: selectedSources.length > 0 ? selectedSources : null,
      devices: selectedDevices.length > 0 ? selectedDevices : null,
      countries: selectedCountries.length > 0 ? selectedCountries : null
    });
  };

  const clearFilters = () => {
    const initialStart = date_range?.min ? date_range.min.split(' ')[0] : '';
    const initialEnd = date_range?.max ? date_range.max.split(' ')[0] : '';
    setStartDate(initialStart);
    setEndDate(initialEnd);
    setSelectedSources([]);
    setSelectedDevices([]);
    setSelectedCountries([]);
    
    onFilterChange({
      start_date: initialStart ? `${initialStart} 00:00:00` : null,
      end_date: initialEnd ? `${initialEnd} 23:59:59` : null,
      sources: null,
      devices: null,
      countries: null
    });
  };

  return (
    <div 
      className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-5 shadow-xs transition-all duration-300"
      onClick={(e) => e.stopPropagation()} // Prevent closing dropdowns
    >
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
        
        {/* Title */}
        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
          <Filter size={18} className="text-indigo-500" />
          <span>Filters</span>
        </div>

        {/* Dynamic Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 flex-1">
          
          {/* Date Picker Start */}
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Start Date</label>
            <div className="relative flex items-center">
              <Calendar size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={startDate}
                min={date_range?.min?.split(' ')[0]}
                max={endDate || date_range?.max?.split(' ')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl py-2 pl-9 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
              />
            </div>
          </div>

          {/* Date Picker End */}
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">End Date</label>
            <div className="relative flex items-center">
              <Calendar size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={endDate}
                min={startDate || date_range?.min?.split(' ')[0]}
                max={date_range?.max?.split(' ')[0]}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl py-2 pl-9 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
              />
            </div>
          </div>

          {/* Source Dropdown */}
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Traffic Source</label>
            <button
              onClick={() => toggleDropdown('source')}
              className="w-full bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-between transition-all"
            >
              <span className="truncate">
                {selectedSources.length === 0 
                  ? "All Channels" 
                  : `${selectedSources.length} Selected`}
              </span>
              <ChevronDown size={14} className={`text-slate-400 transition-transform ${activeDropdown === 'source' ? 'rotate-180' : ''}`} />
            </button>
            
            {activeDropdown === 'source' && (
              <div className="absolute left-0 mt-1.5 w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
                {sources.map((src, i) => {
                  const isChecked = selectedSources.includes(src);
                  return (
                    <button
                      key={i}
                      onClick={() => handleListToggle(src, selectedSources, setSelectedSources)}
                      className="w-full text-left text-xs px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 flex items-center justify-between font-medium transition-colors"
                    >
                      <span>{src}</span>
                      {isChecked && <Check size={14} className="text-indigo-500" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Device Dropdown */}
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Device Type</label>
            <button
              onClick={() => toggleDropdown('device')}
              className="w-full bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-between transition-all"
            >
              <span className="truncate">
                {selectedDevices.length === 0 
                  ? "All Devices" 
                  : `${selectedDevices.length} Selected`}
              </span>
              <ChevronDown size={14} className={`text-slate-400 transition-transform ${activeDropdown === 'device' ? 'rotate-180' : ''}`} />
            </button>
            
            {activeDropdown === 'device' && (
              <div className="absolute left-0 mt-1.5 w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
                {devices.map((dev, i) => {
                  const isChecked = selectedDevices.includes(dev);
                  return (
                    <button
                      key={i}
                      onClick={() => handleListToggle(dev, selectedDevices, setSelectedDevices)}
                      className="w-full text-left text-xs px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 flex items-center justify-between font-medium transition-colors"
                    >
                      <span>{dev}</span>
                      {isChecked && <Check size={14} className="text-indigo-500" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Country Dropdown */}
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Country</label>
            <button
              onClick={() => toggleDropdown('country')}
              className="w-full bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-between transition-all"
            >
              <span className="truncate">
                {selectedCountries.length === 0 
                  ? "All Countries" 
                  : `${selectedCountries.length} Selected`}
              </span>
              <ChevronDown size={14} className={`text-slate-400 transition-transform ${activeDropdown === 'country' ? 'rotate-180' : ''}`} />
            </button>
            
            {activeDropdown === 'country' && (
              <div className="absolute left-0 mt-1.5 w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
                {countries.map((ctry, i) => {
                  const isChecked = selectedCountries.includes(ctry);
                  return (
                    <button
                      key={i}
                      onClick={() => handleListToggle(ctry, selectedCountries, setSelectedCountries)}
                      className="w-full text-left text-xs px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 flex items-center justify-between font-medium transition-colors"
                    >
                      <span>{ctry}</span>
                      {isChecked && <Check size={14} className="text-indigo-500" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Buttons Action */}
        <div className="flex items-center gap-3 self-end xl:self-center mt-3 xl:mt-0 pt-2 xl:pt-0">
          <button
            onClick={clearFilters}
            className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Filters"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
          
          <button
            onClick={applyFilters}
            className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-2 text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            Apply Filters
          </button>
        </div>

      </div>
    </div>
  );
}
