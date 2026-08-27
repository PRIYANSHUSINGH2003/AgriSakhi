def test_api_importable():
    from backend.app.main import app
    assert app.title == "AgriSakhi API"
