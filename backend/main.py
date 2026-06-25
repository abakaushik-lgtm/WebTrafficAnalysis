from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
import pandas as pd
import io
import json
from typing import Optional, List

from generator import generate_traffic_data
from analytics import (
    apply_filters,
    compute_kpis,
    get_charts_data,
    detect_anomalies,
    forecast_traffic,
    generate_insights_and_recommendations
)

app = FastAPI(title="Web Traffic Analytics API")

# Enable CORS for frontend local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store dataframe in-memory (simulating a database for local use)
# In production, this would be stored in a database or cloud storage.
_current_dataframe: Optional[pd.DataFrame] = None

def map_uploaded_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    Standardizes column names of uploaded CSV/Excel files.
    """
    col_mapping = {}
    for col in df.columns:
        col_lower = col.lower().strip()
        if col_lower in ['timestamp', 'date', 'datetime', 'time']:
            col_mapping[col] = 'Timestamp'
        elif col_lower in ['visitor_id', 'visitor', 'user_id', 'user', 'uid']:
            col_mapping[col] = 'Visitor_ID'
        elif col_lower in ['session_id', 'session', 'sid']:
            col_mapping[col] = 'Session_ID'
        elif col_lower in ['page_path', 'page', 'url', 'path', 'uri']:
            col_mapping[col] = 'Page_Path'
        elif col_lower in ['traffic_source', 'source', 'channel', 'medium']:
            col_mapping[col] = 'Traffic_Source'
        elif col_lower in ['device', 'device_type', 'platform']:
            col_mapping[col] = 'Device'
        elif col_lower in ['country', 'location', 'geo', 'nation']:
            col_mapping[col] = 'Country'
        elif col_lower in ['browser', 'browser_type']:
            col_mapping[col] = 'Browser'
        elif col_lower in ['os', 'operating_system']:
            col_mapping[col] = 'OS'
        elif col_lower in ['bounce', 'bounced', 'is_bounce']:
            col_mapping[col] = 'Bounce'
        elif col_lower in ['duration', 'time_spent', 'session_duration', 'length']:
            col_mapping[col] = 'Duration'
        elif col_lower in ['converted', 'conversion', 'is_converted', 'sale']:
            col_mapping[col] = 'Converted'
        elif col_lower in ['is_new_visitor', 'new_visitor', 'is_new', 'first_time']:
            col_mapping[col] = 'Is_New_Visitor'

    # Rename existing columns
    df = df.rename(columns=col_mapping)
    
    # Fill in missing columns with sensible defaults
    if 'Timestamp' not in df.columns:
        df['Timestamp'] = pd.date_range(end=pd.Timestamp.now(), periods=len(df), freq='min')
    else:
        df['Timestamp'] = pd.to_datetime(df['Timestamp'], errors='coerce')
        # Drop rows with invalid dates
        df = df.dropna(subset=['Timestamp'])
        df['Timestamp'] = df['Timestamp'].dt.strftime("%Y-%m-%d %H:%M:%S")

    required_cols = {
        'Visitor_ID': lambda: 'VIS-' + df.index.astype(str),
        'Session_ID': lambda: 'SESS-' + df.index.astype(str),
        'Page_Path': lambda: '/',
        'Traffic_Source': lambda: 'Direct',
        'Device': lambda: 'Desktop',
        'Country': lambda: 'United States',
        'Browser': lambda: 'Chrome',
        'OS': lambda: 'Windows',
        'Bounce': lambda: 0,
        'Duration': lambda: 30,
        'Converted': lambda: 0,
        'Is_New_Visitor': lambda: 1
    }

    for col, default_generator in required_cols.items():
        if col not in df.columns:
            df[col] = default_generator()
        else:
            # Ensure proper types
            if col in ['Bounce', 'Converted', 'Is_New_Visitor']:
                # Clean boolean or integer values
                df[col] = df[col].astype(bool).astype(int)
            elif col == 'Duration':
                df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0).astype(int)
            else:
                df[col] = df[col].astype(str).fillna(f"Unknown")

    return df

def generate_analytics_payload(df: pd.DataFrame, filters: Optional[dict] = None) -> dict:
    """
    Processes analytics and returns a comprehensive JSON payload.
    """
    filtered_df = apply_filters(df, filters)
    
    kpis = compute_kpis(filtered_df)
    charts = get_charts_data(filtered_df)
    
    # Get daily trend for anomaly and forecast
    daily_trend = charts.get('daily_trend', [])
    anomalies = detect_anomalies(daily_trend)
    forecast = forecast_traffic(daily_trend)
    
    insights = generate_insights_and_recommendations(filtered_df, kpis, daily_trend, anomalies)
    
    # Prepare list of unique filters available in this dataset
    unique_filters = {
        "sources": list(df['Traffic_Source'].unique()),
        "devices": list(df['Device'].unique()),
        "countries": list(df['Country'].unique()),
        "date_range": {
            "min": df['Timestamp'].min() if not df.empty else None,
            "max": df['Timestamp'].max() if not df.empty else None
        }
    }
    
    # Limit table rows returned to prevent sending huge payloads
    # Pagination is handled client-side on this subset, or we can send top 1000 records
    table_records = filtered_df.sort_values(by='Timestamp', ascending=False).head(1000).to_dict(orient='records')
    
    return {
        "kpis": kpis,
        "charts": charts,
        "anomalies": anomalies,
        "forecast": forecast,
        "insights": insights,
        "available_filters": unique_filters,
        "raw_records": table_records,
        "total_records_count": len(filtered_df)
    }

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    Uploads a CSV or Excel file and generates analysis.
    """
    global _current_dataframe
    filename = file.filename.lower()
    
    contents = await file.read()
    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(contents))
        elif filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Invalid file type. Please upload a CSV or Excel file.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(e)}")

    if df.empty:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    # Standardize schema
    _current_dataframe = map_uploaded_columns(df)
    
    payload = generate_analytics_payload(_current_dataframe)
    return payload

@app.get("/api/sample-data")
def get_sample_data(days: int = Query(30, ge=7, le=90)):
    """
    Generates synthetic website traffic data.
    """
    global _current_dataframe
    df = generate_traffic_data(days=days)
    _current_dataframe = df
    
    payload = generate_analytics_payload(_current_dataframe)
    return payload

@app.post("/api/filter")
def filter_data(filters: dict):
    """
    Applies filters to the current loaded dataset.
    """
    global _current_dataframe
    if _current_dataframe is None:
        # Fallback to generating sample data
        _current_dataframe = generate_traffic_data(days=30)
        
    payload = generate_analytics_payload(_current_dataframe, filters)
    return payload

@app.get("/api/export/{format_type}")
def export_data(format_type: str, filters_json: Optional[str] = Query(None)):
    """
    Exports the current filtered dataset as Excel or CSV.
    """
    global _current_dataframe
    if _current_dataframe is None:
        _current_dataframe = generate_traffic_data(days=30)
        
    filters = None
    if filters_json:
        try:
            filters = json.loads(filters_json)
        except Exception:
            pass
            
    filtered_df = apply_filters(_current_dataframe, filters)
    
    # Select columns to export in a user-friendly format
    export_df = filtered_df[[
        'Timestamp', 'Visitor_ID', 'Session_ID', 'Page_Path',
        'Traffic_Source', 'Device', 'Country', 'Browser',
        'OS', 'Bounce', 'Duration', 'Converted'
    ]].copy()
    
    export_df.columns = [
        'Timestamp', 'Visitor ID', 'Session ID', 'Page Path',
        'Traffic Source', 'Device', 'Country', 'Browser',
        'Operating System', 'Bounced?', 'Duration (sec)', 'Converted?'
    ]
    
    if format_type.lower() == "excel":
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            export_df.to_excel(writer, index=False, sheet_name='Traffic Analytics')
        output.seek(0)
        
        headers = {
            'Content-Disposition': 'attachment; filename="web_traffic_report.xlsx"',
            'Content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }
        return StreamingResponse(output, headers=headers)
        
    elif format_type.lower() == "csv":
        stream = io.StringIO()
        export_df.to_csv(stream, index=False)
        response = StreamingResponse(io.BytesIO(stream.getvalue().encode('utf-8')), media_type="text/csv")
        response.headers["Content-Disposition"] = "attachment; filename=web_traffic_report.csv"
        return response
        
    else:
        raise HTTPException(status_code=400, detail="Invalid format. Supported formats: 'csv', 'excel'")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
