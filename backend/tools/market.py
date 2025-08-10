import csv
import os

def get_market_price(crop_type, region):
    """
    Returns the latest market price for a crop in a region using real CSV data.
    """
    csv_path = os.path.join(os.path.dirname(__file__), '../data/market_prices_sample.csv')
    try:
        with open(csv_path, newline='', encoding='utf-8') as csvfile:
            reader = csv.DictReader(csvfile)
            latest_row = None
            for row in reader:
                if row['Commodity'].lower() == crop_type.lower() and (
                    row['Market'].lower() == region.lower() or row['State'].lower() == region.lower()
                ):
                    if not latest_row or row['Date'] > latest_row['Date']:
                        latest_row = row
            if latest_row:
                return f"Market price for {crop_type} in {region} is ₹{latest_row['Modal_Price']}/quintal (as of {latest_row['Date']})."
    except Exception as e:
        return f"Error reading market data: {e}"
    return f"No market price found for {crop_type} in {region}."
