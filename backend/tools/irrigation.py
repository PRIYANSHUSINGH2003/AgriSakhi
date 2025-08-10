import csv
import os
from datetime import datetime

def lookup_soil_type(region):
    csv_path = os.path.join(os.path.dirname(__file__), '../data/soil_types_sample.csv')
    if os.path.exists(csv_path):
        try:
            with open(csv_path, newline='', encoding='utf-8') as csvfile:
                reader = csv.DictReader(csvfile)
                for row in reader:
                    if row['region'].lower() == region.lower():
                        return row['soil_type']
        except Exception:
            pass
    return 'loamy'  # default

def lookup_weather(region, date=None):
    csv_path = os.path.join(os.path.dirname(__file__), '../data/weather_sample.csv')
    if os.path.exists(csv_path):
        try:
            with open(csv_path, newline='', encoding='utf-8') as csvfile:
                reader = csv.DictReader(csvfile)
                for row in reader:
                    if row['region'].lower() == region.lower():
                        if not date or row['date'] == date:
                            return row['weather']
        except Exception:
            pass
    return 'monsoon'  # default

def calculate_irrigation_schedule(crop_type, soil_type, weather, region=None, date=None):
    """
    Returns irrigation advice for a crop, soil, and weather using real CSV data if available.
    If soil_type or weather is None, looks up from soil_types_sample.csv and weather_sample.csv.
    """
    # Lookup soil and weather if not provided
    if (not soil_type or soil_type == 'Auto') and region:
        soil_type = lookup_soil_type(region)
    if (not weather or weather == 'Auto') and region:
        weather = lookup_weather(region, date)

    csv_path = os.path.join(os.path.dirname(__file__), '../data/irrigation_sample.csv')
    if os.path.exists(csv_path):
        try:
            with open(csv_path, newline='', encoding='utf-8') as csvfile:
                reader = csv.DictReader(csvfile)
                for row in reader:
                    if (row['crop'].lower() == crop_type.lower() and
                        row['soil'].lower() == soil_type.lower() and
                        row['weather'].lower() == weather.lower()):
                        return row['advice']
        except Exception as e:
            return f"Error reading irrigation data: {e}"
    # Fallback demo logic
    return f"Irrigation schedule for {crop_type} on {soil_type} soil during {weather} season. (demo only)"
