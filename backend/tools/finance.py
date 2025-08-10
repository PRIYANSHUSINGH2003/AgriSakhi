import csv
import os


def normalize_region(name: str) -> str:
    """Normalize region/state names to snake_case for matching."""
    if not name:
        return ""
    raw = name.strip().lower()
    normalized = raw.replace(" ", "_")
    # Common aliases/abbreviations
    aliases = {
        "up": "uttar_pradesh",
        "uttar pradesh": "uttar_pradesh",
        "tamil nadu": "tamilnadu",
    }
    return aliases.get(raw, normalized)


def get_finance_options(crop_type, region):
    """
    Returns a list of finance schemes for a region using CSV data.
    Handles variations in header names and missing fields robustly.
    """
    csv_path = os.path.join(os.path.dirname(__file__), '../data/schemes_sample.csv')
    schemes = []
    target_region = normalize_region(region)
    try:
        with open(csv_path, newline='', encoding='utf-8') as csvfile:
            reader = csv.DictReader(csvfile)
            headers = {h.lower(): h for h in (reader.fieldnames or [])}
            state_key = headers.get('state') or headers.get('region')
            scheme_key = headers.get('scheme name') or headers.get('scheme') or headers.get('name')
            eligibility_key = headers.get('eligibility')
            amount_key = headers.get('amount') or headers.get('key benefits') or headers.get('benefits') or headers.get('objective')

            for row in reader:
                row_region_raw = row.get(state_key, '') if state_key else ''
                row_region = normalize_region(row_region_raw)
                if (target_region and row_region == target_region) or row_region == 'all':
                    scheme = row.get(scheme_key, 'Scheme') if scheme_key else 'Scheme'
                    eligibility = row.get(eligibility_key, '') if eligibility_key else ''
                    amount_val = row.get(amount_key, '') if amount_key else ''
                    # If using benefits/objective as amount, prefix and truncate for brevity
                    if amount_key and amount_key.lower() in ('key benefits', 'benefits'):
                        amount_val = f"Benefits: {amount_val[:120]}{'...' if len(amount_val) > 120 else ''}"
                    elif amount_key and amount_key.lower() == 'objective':
                        amount_val = f"Objective: {amount_val[:120]}{'...' if len(amount_val) > 120 else ''}"
                    schemes.append({
                        'scheme': scheme,
                        'amount': amount_val,
                        'eligibility': eligibility
                    })

        # Fallback: if no region-specific schemes found, return a few generic ones
        if not schemes:
            with open(csv_path, newline='', encoding='utf-8') as csvfile:
                reader = csv.DictReader(csvfile)
                headers = {h.lower(): h for h in (reader.fieldnames or [])}
                scheme_key = headers.get('scheme name') or headers.get('scheme') or headers.get('name')
                eligibility_key = headers.get('eligibility')
                amount_key = headers.get('amount') or headers.get('key benefits') or headers.get('benefits') or headers.get('objective')
                for i, row in enumerate(reader):
                    if i >= 3:
                        break
                    scheme = row.get(scheme_key, 'Scheme') if scheme_key else 'Scheme'
                    eligibility = row.get(eligibility_key, '') if eligibility_key else ''
                    amount_val = row.get(amount_key, '') if amount_key else ''
                    if amount_key and amount_key.lower() in ('key benefits', 'benefits'):
                        amount_val = f"Benefits: {amount_val[:120]}{'...' if len(amount_val) > 120 else ''}"
                    elif amount_key and amount_key.lower() == 'objective':
                        amount_val = f"Objective: {amount_val[:120]}{'...' if len(amount_val) > 120 else ''}"
                    schemes.append({
                        'scheme': scheme,
                        'amount': amount_val,
                        'eligibility': eligibility
                    })
    except Exception as e:
        schemes.append({'scheme': 'Error', 'amount': '', 'eligibility': f"Error reading schemes data: {e}"})
    return schemes
