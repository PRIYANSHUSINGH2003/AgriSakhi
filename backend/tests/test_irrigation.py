from backend.tools.irrigation import build_advice

def test_irrigation_has_action_steps():
    data=build_advice("wheat","loamy","summer","flowering")
    assert data["confidence"] > 0
    assert len(data["steps"]) >= 3
