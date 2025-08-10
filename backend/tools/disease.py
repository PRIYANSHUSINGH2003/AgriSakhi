import csv
import os

def diagnose_disease(symptoms):
    """
    Returns disease diagnosis using real CSV data if available, else demo logic.
    """
    csv_path = os.path.join(os.path.dirname(__file__), '../data/disease_sample.csv')
    if os.path.exists(csv_path):
        try:
            with open(csv_path, newline='', encoding='utf-8') as csvfile:
                reader = csv.DictReader(csvfile)
                for row in reader:
                    if row['symptom_keyword'].lower() in symptoms.lower():
                        return f"Diagnosis: {row['diagnosis']}. Advice: {row['advice']}"
        except Exception as e:
            return f"Error reading disease data: {e}"
    # Fallback demo logic
    if "yellow" in symptoms.lower():
        return "Possible nitrogen deficiency. (demo only)"
    return "No disease detected. (demo only)"
