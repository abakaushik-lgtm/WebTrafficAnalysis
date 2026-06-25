# AetherAnalytics — Web Traffic Analytics Dashboard

A modern, responsive, and aesthetically stunning Web Traffic Analytics Dashboard designed to help users analyze website performance, visitor demographics, and user behavior. Built with a React + Vite + Tailwind CSS v4 frontend and a FastAPI backend, AetherAnalytics integrates automated data processing, machine learning forecasting, and heuristic AI insights.

![AetherAnalytics Dashboard](https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80)

---

## 🚀 Features

- **📂 Multi-Format File Upload**: Seamlessly parse CSV and Excel files containing website logs. Features a smart header mapping algorithm that adapts to various naming structures (e.g., mapping `uid`/`user` to `Visitor_ID`).
- **📊 Interactive Key Metrics (KPIs)**: Instantly track Unique Visitors, Total Page Views, Sessions, Average Session Duration, Bounce Rate, and Conversion Rate.
- **📈 Recharts Data Visualizations**:
  - **Traffic Trend**: Interactive dual Area/Line charts indicating view surges and distinct user sessions.
  - **Acquisition Channels**: Semi-donut charts segmenting traffic by source (Organic, Direct, Social, Referral, Paid).
  - **Device Distribution**: Mobile vs. Desktop vs. Tablet splits.
  - **Geographic Visitor Spread**: Regional volume bars.
  - **Technology Environment**: Top browsers and operating systems tracking.
- **🔥 Hourly Activity Heatmap**: Interactive custom grid (Hour of Day vs. Day of Week) indicating peak visitor density.
- **🧠 Bonus AI Features**:
  - **⚠️ Anomaly Detection**: Statistical Z-score anomaly detector identifying sudden traffic surges or outages/drops.
  - **🔮 Machine Learning Forecast**: Holt-Winters double exponential time-series algorithm projecting next week's views with shaded 95% confidence intervals.
  - **💡 AI Executive Summary**: Automated natural-language narrative briefing summarizing performance, conversions, and target pages.
  - **🎯 Actionable Recommendations**: Custom diagnostic cards highlighting high-impact UI/UX and target marketing opportunities.
- **📄 Export Formats**: Save reports as structured CSV, formatted Excel, or render the exact layout to high-DPI PDFs using client-side canvas capturing.
- **🌗 Dark Mode Toggle**: Native theme toggle with responsive glassmorphism styles and transitions.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS v4, Recharts, Lucide Icons, html2canvas, jsPDF.
- **Backend**: FastAPI (Python), Pandas, NumPy, SciPy (Optimization/Forecasting), Uvicorn.

---

## 🏁 Quick Start

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **Python** (v3.10 or higher)

### 2. Run the FastAPI Backend
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual env
# On Windows:
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install fastapi uvicorn pandas openpyxl numpy scipy python-multipart

# Start the server
python main.py
```
The API server will launch at `http://localhost:8000`. You can inspect the interactive OpenAPI/Swagger docs at `http://localhost:8000/docs`.

### 3. Run the React Frontend
```bash
# Navigate to frontend directory
cd frontend

# Install packages
npm install

# Run the development server
npm run dev
```
The React app will launch at `http://localhost:5173`. Open it in your browser.

---

## 📋 CSV/Excel Upload Schema

To upload your custom traffic logs, the file should contain columns that map to the following attributes. The server maps column headers case-insensitively and handles missing fields using realistic fallback defaults:

| Required/Mapped Header | Description | Example Values |
| :--- | :--- | :--- |
| **Timestamp / Date** | Date and time of the event | `2026-06-25 14:15:30` |
| **Visitor_ID / User** | Unique identifier for a visitor | `VIS-A1B2C3D4` |
| **Session_ID** | Unique identifier for a session | `SESS-98765432` |
| **Page_Path** | Path URI visited | `/`, `/pricing`, `/checkout` |
| **Traffic_Source** | Channel source | `Organic Search`, `Direct`, `Paid Ads` |
| **Device** | Device form-factor | `Desktop`, `Mobile`, `Tablet` |
| **Country** | Visitor geographic region | `United States`, `India` |
| **Browser** | Browser version | `Chrome`, `Safari` |
| **OS** | Operating system | `Windows`, `macOS`, `iOS` |
| **Bounce** | Boolean flag for bounced sessions | `1` (Yes) or `0` (No) |
| **Duration** | Event duration in seconds | `45` |
| **Converted** | Boolean flag for checkout/conversions | `1` or `0` |
