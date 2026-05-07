# Presensi App (Frontend)

Quick setup for the frontend (Vite + React + Tailwind). This project expects the backend server running at the same origin (or proxy). The face detection uses `face-api.js` and requires downloading model files.

Steps:

1. Install deps

```bash
cd "d:/TMI Projects/presensi-app/frontend"
npm install
```

2. Download face-api models

Download the `weights` from the face-api repo and place them into `public/models` so that the client can load `/models/*` files. Minimal models used: `tiny_face_detector_model-weights_manifest.json`, `face_landmark_68_model-weights_manifest.json`, `face_recognition_model-weights_manifest.json` and their binary files.

3. Run dev server

```bash
npm run dev
```

4. Run backend (see `backend/README.md`)

Notes:
- The frontend uses `/api` endpoints; if backend runs on different origin, configure proxy in `vite.config.js` or update axios base URL.
