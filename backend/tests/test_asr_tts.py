from fastapi.testclient import TestClient
from app.main import app

def test_asr():
    client = TestClient(app)
    response = client.post("/api/asr", data=b"fake audio bytes")
    assert response.status_code == 200
    assert "Transcribed text" in response.json()["transcript"]

def test_tts():
    client = TestClient(app)
    response = client.post("/api/tts", json={"text": "Hello world"})
    assert response.status_code == 200
    assert "AUDIO_BYTES" in response.json()["audio"]
