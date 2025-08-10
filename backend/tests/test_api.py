from fastapi.testclient import TestClient
from app.main import app

def test_query():
    client = TestClient(app)
    response = client.post("/api/query", json={"query": "When should I irrigate wheat in Delhi during monsoon?"})
    assert response.status_code == 200
    data = response.json()
    assert "AgriSakhi's advice" in data["answer"]
    assert data["extracted"]["crop"] == "wheat"
    assert data["extracted"]["region"] == "Delhi"
    assert data["extracted"]["weather"] == "monsoon"
    assert "risk_flag" in data

def test_health():
    client = TestClient(app)
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_info():
    client = TestClient(app)
    response = client.get("/api/info")
    assert response.status_code == 200
    assert "crops" in response.json()
