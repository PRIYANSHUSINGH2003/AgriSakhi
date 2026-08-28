# Dev-server/API fix

## Root cause

The browser requested `/api/info` and `/api/health` from `localhost:5173`. Vite is configured to proxy `/api` to FastAPI on `127.0.0.1:8000`. When the FastAPI process is stopped, that upstream connection fails, so the browser reports an API/proxy error even though React/Vite is running correctly.

The provided terminal log also shows the FastAPI process being shut down after startup. Therefore the `500` seen by the frontend was primarily a stopped-backend/upstream problem, not a FastAPI route failure.

## Revision

- Vite development now uses `http://127.0.0.1:8000` directly by default, while the `/api` proxy remains available as a fallback.
- Backend CORS already allows `http://localhost:5173`.
- The launcher uses the virtual-environment Python executable plus `python -m uvicorn`, so `uvicorn` does not depend on PATH activation.
- The backend launcher does not reinstall dependencies on every start.
- Vite uses `strictPort: true` so the development URL stays at port 5173.
- The service worker ignores `chrome-extension:`, API and Vite HMR/client requests, preventing `Cache.put` errors for unsupported schemes and avoiding API/HMR interception.

## Correct startup

### Terminal 1 — keep it running

```bat
cd C:\Users\wellcome\OneDrive\Desktop\All_Project\agrisakhi
run_backend.bat
```

You should keep seeing the server on:

```text
http://127.0.0.1:8000
```

### Terminal 2 — keep it running

```bat
cd C:\Users\wellcome\OneDrive\Desktop\All_Project\agrisakhi
run_frontend.bat
```

Open:

```text
http://localhost:5173
```

Do not answer `y` at a separate `Terminate batch job` prompt unless you intend to stop the server. `Ctrl+C` stops the current server process.
