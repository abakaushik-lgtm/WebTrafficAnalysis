import datetime
import random
import uuid
import pandas as pd
import numpy as np

def generate_traffic_data(days=30, num_visitors=1500, include_anomalies=True):
    """
    Generates a realistic website traffic dataset.
    Returns a pandas DataFrame.
    """
    # Set seed for reproducibility
    random.seed(42)
    np.random.seed(42)

    # Base list of pages with search weights/probabilities
    pages = [
        {"path": "/", "weight": 0.35, "name": "Home Page"},
        {"path": "/features", "weight": 0.20, "name": "Features Page"},
        {"path": "/pricing", "weight": 0.15, "name": "Pricing Page"},
        {"path": "/blog", "weight": 0.12, "name": "Blog Home"},
        {"path": "/docs", "weight": 0.08, "name": "Documentation"},
        {"path": "/contact", "weight": 0.06, "name": "Contact Us"},
        {"path": "/checkout", "weight": 0.04, "name": "Checkout Page"}
    ]
    
    page_paths = [p["path"] for p in pages]
    page_weights = [p["weight"] for p in pages]

    # Demographic weights
    sources = ["Organic Search", "Direct", "Referral", "Social Media", "Paid Ads"]
    source_weights = [0.45, 0.20, 0.15, 0.12, 0.08]

    devices = ["Desktop", "Mobile", "Tablet"]
    device_weights = [0.40, 0.53, 0.07]

    countries = ["United States", "United Kingdom", "India", "Germany", "Canada", "France", "Australia"]
    country_weights = [0.35, 0.15, 0.18, 0.10, 0.08, 0.08, 0.06]

    browsers_by_device = {
        "Desktop": (["Chrome", "Safari", "Firefox", "Edge"], [0.60, 0.15, 0.13, 0.12]),
        "Mobile": (["Chrome Mobile", "Safari Mobile", "Firefox Focus"], [0.65, 0.32, 0.03]),
        "Tablet": (["Safari Mobile", "Chrome Mobile"], [0.70, 0.30])
    }

    os_by_device = {
        "Desktop": (["Windows", "macOS", "Linux"], [0.65, 0.30, 0.05]),
        "Mobile": (["Android", "iOS"], [0.68, 0.32]),
        "Tablet": (["iOS", "Android"], [0.75, 0.25])
    }

    # Generate a pool of visitor IDs to simulate new vs returning visitors
    visitor_pool = [f"VIS-{uuid.uuid4().hex[:8].upper()}" for _ in range(num_visitors)]
    
    # Track returning vs new
    returning_visitors_pool = visitor_pool[:int(num_visitors * 0.35)] # 35% are potential returning visitors
    new_visitors_pool = visitor_pool[int(num_visitors * 0.35):]
    
    # We will generate traffic starting from `days` ago until today
    end_date = datetime.datetime.now()
    start_date = end_date - datetime.timedelta(days=days)
    
    records = []
    
    # Generate daily records
    current_date = start_date
    day_idx = 0
    while current_date <= end_date:
        # Determine daily traffic volume with weekly seasonality (weekends are lower)
        is_weekend = current_date.weekday() in (5, 6)
        
        # Base daily visitors
        base_visitors = random.randint(180, 280)
        if is_weekend:
            base_visitors = int(base_visitors * 0.65) # 35% drop on weekends
            
        # Add random noise
        daily_visitors_count = int(base_visitors * random.uniform(0.9, 1.1))
        
        # Inject custom anomalies if enabled
        # Spike on day 12 (e.g. viral campaign)
        is_spike = False
        is_drop = False
        if include_anomalies and day_idx == 12:
            daily_visitors_count = int(daily_visitors_count * 3.2) # 3.2x spike
            is_spike = True
        # Drop on day 22 (e.g. server outage for half a day)
        elif include_anomalies and day_idx == 22:
            daily_visitors_count = int(daily_visitors_count * 0.25) # 75% drop
            is_drop = True

        for _ in range(daily_visitors_count):
            # Select visitor (returning vs new)
            is_returning = random.random() < 0.30 # 30% chance for a returning visitor on any given day
            if is_returning:
                visitor_id = random.choice(returning_visitors_pool)
            else:
                visitor_id = random.choice(new_visitors_pool)

            # Generate visitor properties (fixed per visitor to keep it realistic, but simplified here)
            country = np.random.choice(countries, p=country_weights)
            source = np.random.choice(sources, p=source_weights)
            device = np.random.choice(devices, p=device_weights)
            
            # Browser and OS depend on Device
            b_list, b_weights = browsers_by_device[device]
            browser = np.random.choice(b_list, p=b_weights)
            
            os_list, os_weights = os_by_device[device]
            os = np.random.choice(os_list, p=os_weights)

            # Generate standard time for this visit
            # Distribution of activity during the day (heatmap): peaks around 9 AM-11 AM and 2 PM-5 PM, low at night
            hour_weights = [0.01, 0.005, 0.005, 0.005, 0.01, 0.02, 0.04, 0.06, 0.08, 0.10, 0.09, 0.08, 0.07, 0.07, 0.08, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02, 0.015, 0.01]
            hour = np.random.choice(list(range(24)), p=hour_weights)
            minute = random.randint(0, 59)
            second = random.randint(0, 59)
            
            visit_timestamp = current_date.replace(hour=hour, minute=minute, second=second)
            
            # Session details
            session_id = f"SESS-{uuid.uuid4().hex[:10].upper()}"
            
            # Number of pageviews in this session
            # Bounced sessions (1 pageview, short duration)
            # Normal session (2-8 pageviews)
            # High engaged session (9+ pageviews)
            
            # Base bounce rate factors
            bounce_prob = 0.45
            if device == "Mobile":
                bounce_prob += 0.15 # Higher bounce rate on mobile
            if source == "Social Media":
                bounce_prob += 0.10 # Higher bounce rate from social
            if is_drop:
                bounce_prob += 0.35 # High bounce during outage
                
            bounce_prob = min(max(bounce_prob, 0.15), 0.90)
            
            is_bounce = random.random() < bounce_prob
            
            if is_bounce:
                pageviews_in_sess = 1
                session_duration = 0
            else:
                pageviews_in_sess = random.randint(2, 6)
                # Random duration (avg 60s per page)
                session_duration = pageviews_in_sess * random.randint(20, 100)
                
            # Handle conversion
            # Conversions are when the user hits /checkout
            # Direct/Organic/Paid usually have higher conversions
            conv_prob = 0.025
            if source == "Paid Ads":
                conv_prob += 0.02
            if source == "Social Media":
                conv_prob -= 0.01
            if device == "Mobile":
                conv_prob -= 0.01
            if is_bounce:
                conv_prob = 0.0
                
            conv_prob = max(0.0, conv_prob)
            is_converted = (not is_bounce) and (random.random() < conv_prob)
            
            # Generate the page views for this session
            time_offset = 0
            for pv in range(pageviews_in_sess):
                # Page path selection
                if pv == 0:
                    # First page is entry, heavily landing page (Home / or Blog or Features)
                    # Let's skew landing pages
                    landing_paths = ["/", "/features", "/blog", "/docs"]
                    landing_weights = [0.50, 0.20, 0.20, 0.10]
                    page_path = np.random.choice(landing_paths, p=landing_weights)
                elif is_converted and pv == pageviews_in_sess - 1:
                    # Last page is checkout if converted
                    page_path = "/checkout"
                else:
                    page_path = np.random.choice(page_paths, p=page_weights)

                # Duration of this page view
                if is_bounce:
                    pv_duration = 0
                else:
                    pv_duration = int(session_duration / pageviews_in_sess) + random.randint(-10, 10)
                    pv_duration = max(5, pv_duration)
                
                pv_timestamp = visit_timestamp + datetime.timedelta(seconds=time_offset)
                
                records.append({
                    "Timestamp": pv_timestamp.strftime("%Y-%m-%d %H:%M:%S"),
                    "Visitor_ID": visitor_id,
                    "Session_ID": session_id,
                    "Page_Path": page_path,
                    "Traffic_Source": source,
                    "Device": device,
                    "Country": country,
                    "Browser": browser,
                    "OS": os,
                    "Bounce": 1 if (is_bounce and pv == 0) else 0, # bounce is marked on session start
                    "Duration": pv_duration,
                    "Converted": 1 if (is_converted and page_path == "/checkout") else 0,
                    "Is_New_Visitor": 0 if is_returning else 1
                })
                
                # Increment time offset for next pageview in session
                time_offset += pv_duration + random.randint(2, 10)
                
        current_date += datetime.timedelta(days=1)
        day_idx += 1
        
    df = pd.DataFrame(records)
    # Sort by timestamp
    df['Timestamp'] = pd.to_datetime(df['Timestamp'])
    df = df.sort_values(by='Timestamp').reset_index(drop=True)
    df['Timestamp'] = df['Timestamp'].dt.strftime("%Y-%m-%d %H:%M:%S")
    return df

if __name__ == "__main__":
    df = generate_traffic_data(30)
    print(f"Generated {len(df)} records.")
    print(df.head())
    df.to_csv("sample_traffic_data.csv", index=False)
    print("Saved to sample_traffic_data.csv")
