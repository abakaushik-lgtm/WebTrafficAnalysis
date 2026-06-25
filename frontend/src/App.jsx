import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Upload, 
  RefreshCw, 
  Sun, 
  Moon, 
  Download, 
  AlertCircle,
  Database,
  Sparkles,
  ChevronRight,
  TrendingUp,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

import KPICards from './components/KPICards';
import AnalyticsCharts from './components/AnalyticsCharts';
import Filters from './components/Filters';
import DataTable from './components/DataTable';
import AIInsights from './components/AIInsights';

const API_BASE_URL = 'http://localhost:8000';

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState('light');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentFilters, setCurrentFilters] = useState({});
  const [exporting, setExporting] = useState(false);
  const [sampleDays, setSampleDays] = useState(30);

  // Sync dark theme class on documentElement
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Load sample data on initial render
  useEffect(() => {
    fetchSampleData(30);
  }, []);

  const fetchSampleData = async (days = 30) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/sample-data?days=${days}`);
      if (!response.ok) {
        throw new Error("Failed to load sample dataset from server.");
      }
      const result = await response.json();
      setData(result);
      setCurrentFilters({}); // reset filters on new dataset loading
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errDetails = await response.json();
        throw new Error(errDetails.detail || "Error processing file.");
      }
      
      const result = await response.json();
      setData(result);
      setCurrentFilters({}); // reset
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      event.target.value = ''; // Reset input selection
    }
  };

  const handleFilterChange = async (filters) => {
    setLoading(true);
    setError(null);
    setCurrentFilters(filters);
    try {
      const response = await fetch(`${API_BASE_URL}/api/filter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(filters),
      });
      if (!response.ok) {
        throw new Error("Failed to apply filters to dataset.");
      }
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportFile = (formatType) => {
    if (!data) return;
    const filterQuery = currentFilters && Object.keys(currentFilters).length > 0
      ? `?filters_json=${encodeURIComponent(JSON.stringify(currentFilters))}`
      : '';
    window.open(`${API_BASE_URL}/api/export/${formatType}${filterQuery}`, '_blank');
  };

  const handleExportPDF = async () => {
    const element = document.getElementById('dashboard-capture');
    if (!element) return;
    setExporting(true);
    
    // Switch temporary tabs/visibility or style tweaks if needed
    // html2canvas works best if the element is visible
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc',
        windowWidth: 1400 // force a stable width during canvas drawing
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 size width in mm
      const pageHeight = 295; // A4 size height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }
      pdf.save('web-traffic-analytics-report.pdf');
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      alert("Failed to export PDF report. Check console logs.");
    } finally {
      setExporting(false);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 antialiased selection:bg-indigo-500 selection:text-white pb-12">
      
      {/* Dynamic Background Mesh Grid */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-indigo-500/5 via-transparent to-transparent pointer-events-none" />
      
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-slate-950/75 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <BarChart3 size={22} className="stroke-[2.25]" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-750 dark:from-white dark:to-slate-350">
                AetherAnalytics
              </h1>
              <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest leading-none">Traffic Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-100/50 dark:hover:bg-slate-900/60 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Upload File Input */}
            <label className="flex items-center gap-1.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-850 dark:hover:bg-white text-white dark:text-slate-950 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs">
              <Upload size={14} />
              <span>Upload CSV/Excel</span>
              <input 
                type="file" 
                accept=".csv, .xlsx, .xls" 
                onChange={handleFileUpload} 
                className="hidden" 
              />
            </label>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {/* Error Handling */}
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-2xl p-4 flex items-start gap-3 text-rose-800 dark:text-rose-400 text-xs">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-bold">Error Loaded:</span> {error}
            </div>
          </div>
        )}

        {/* Top bar with selection and sample generator */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-850 dark:text-slate-100 tracking-tight">Analytics Overview</h2>
            <p className="text-xs text-slate-500 dark:text-slate-450 mt-1">Real-time metrics, predictive forecasting models, and behavioral segmentation</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500">Dataset Window:</span>
            <select
              value={sampleDays}
              onChange={(e) => {
                const days = Number(e.target.value);
                setSampleDays(days);
                fetchSampleData(days);
              }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="15">Last 15 Days</option>
              <option value="30">Last 30 Days (Recommended)</option>
              <option value="60">Last 60 Days</option>
              <option value="90">Last 90 Days</option>
            </select>

            <button
              onClick={() => fetchSampleData(sampleDays)}
              className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
              <span>Regen Sample</span>
            </button>
          </div>
        </div>

        {/* Global Dataset loaded check */}
        {loading && !data ? (
          <div className="flex flex-col items-center justify-center h-96 gap-4">
            <div className="relative">
              <div className="h-10 w-10 rounded-full border-4 border-indigo-200 dark:border-indigo-950 border-t-indigo-600 animate-spin" />
            </div>
            <p className="text-xs font-bold text-slate-550 dark:text-slate-400">Analyzing web traffic logs...</p>
          </div>
        ) : data ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            
            {/* Filters component */}
            <Filters 
              availableFilters={data.available_filters} 
              onFilterChange={handleFilterChange} 
            />

            {/* Dashboard Tabs & Exports Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 gap-4">
              
              {/* Tab Navigation */}
              <div className="flex items-center gap-6 text-sm font-semibold select-none">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`pb-3 relative transition-colors ${
                    activeTab === 'dashboard' 
                      ? 'text-indigo-600 dark:text-indigo-400' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  } cursor-pointer`}
                >
                  <span className="flex items-center gap-2">
                    <BarChart3 size={16} />
                    <span>Dashboard Metrics</span>
                  </span>
                  {activeTab === 'dashboard' && (
                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 dark:bg-indigo-400" />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('logs')}
                  className={`pb-3 relative transition-colors ${
                    activeTab === 'logs' 
                      ? 'text-indigo-600 dark:text-indigo-400' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  } cursor-pointer`}
                >
                  <span className="flex items-center gap-2">
                    <Database size={16} />
                    <span>Raw Visitor Logs</span>
                  </span>
                  {activeTab === 'logs' && (
                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 dark:bg-indigo-400" />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('ai')}
                  className={`pb-3 relative transition-colors ${
                    activeTab === 'ai' 
                      ? 'text-indigo-600 dark:text-indigo-400' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  } cursor-pointer`}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles size={16} />
                    <span>AI Engine & Forecasting</span>
                  </span>
                  {activeTab === 'ai' && (
                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 dark:bg-indigo-400" />
                  )}
                </button>
              </div>

              {/* Exports Actions */}
              <div className="flex items-center gap-2.5 pb-2.5 sm:pb-0">
                <button
                  onClick={() => handleExportFile('csv')}
                  className="flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer"
                >
                  <FileText size={12} />
                  <span>CSV</span>
                </button>
                <button
                  onClick={() => handleExportFile('excel')}
                  className="flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer"
                >
                  <FileSpreadsheet size={12} />
                  <span>Excel</span>
                </button>
                <button
                  onClick={handleExportPDF}
                  disabled={exporting}
                  className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100/60 dark:hover:bg-indigo-900/40 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  <Download size={12} className={exporting ? 'animate-bounce' : ''} />
                  <span>{exporting ? 'Generating PDF...' : 'Export PDF'}</span>
                </button>
              </div>

            </div>

            {/* Display loading overlay during filters changes */}
            <div className="relative">
              {loading && (
                <div className="absolute inset-0 bg-slate-50/50 dark:bg-slate-950/50 backdrop-blur-[1px] z-10 flex items-center justify-center h-96">
                  <div className="h-8 w-8 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin" />
                </div>
              )}

              {/* PDF Capture Wrapping Node */}
              <div id="dashboard-capture" className="space-y-8 p-1">
                {activeTab === 'dashboard' && (
                  <>
                    <KPICards kpis={data.kpis} />
                    <AnalyticsCharts charts={data.charts} />
                  </>
                )}

                {activeTab === 'logs' && (
                  <DataTable records={data.raw_records} />
                )}

                {activeTab === 'ai' && (
                  <AIInsights 
                    insights={data.insights} 
                    anomalies={data.anomalies}
                    forecast={data.forecast}
                    dailyTrend={data.charts.daily_trend}
                  />
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-96 gap-4 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
            <Database size={40} className="stroke-[1.5]" />
            <div className="text-center">
              <p className="text-sm font-semibold">No dataset active</p>
              <p className="text-xs text-slate-500">Upload a traffic log file or generate a sample dataset to begin.</p>
            </div>
            <button 
              onClick={() => fetchSampleData(30)}
              className="bg-indigo-600 text-white rounded-xl py-2 px-5 text-xs font-bold shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Generate Sample Dataset
            </button>
          </div>
        )}

      </main>
    </div>
  );
}
