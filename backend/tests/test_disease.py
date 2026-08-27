from backend.tools.disease import symptom_triage

def test_disease_is_conservative():
    data=symptom_triage("yellow spots on leaves")
    assert data["possible_categories"]
    assert any("confirm" in x.lower() or "avoid" in x.lower() for x in data["next_steps"])
