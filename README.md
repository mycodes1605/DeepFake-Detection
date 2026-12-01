# DeepGuard — Robust Deepfake Detection Frontend

A production-quality React frontend for the final-year AI project  
**"Robust Deepfake Detection in Facial Videos under Compression using Transfer Learning"**  
Galgotias University · Team: Anand Yadav, Aman Tiwari · Guide: Mr. K. Rajkannan

---

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 + Vite 5 | App framework & dev server |
| TypeScript | Static typing |
| Tailwind CSS 3 | Utility-first styling (custom Deep Navy & Copper theme) |
| React Router 6 | Client-side routing |
| Framer Motion | Page & component animations |
| Recharts | Line / Radar charts |
| lucide-react | Icon set |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server  (opens at http://localhost:5173)
npm run dev

# 3. Production build
npm run build
```

No additional environment setup is needed — the app runs with mocked data by default.

---

## Environment Variables

Create a `.env` file (already included) with:

```env
# true  → use mock data (no backend needed)
# false → hit the real FastAPI backend
VITE_USE_MOCK=true

# Base URL of your FastAPI server (only used when VITE_USE_MOCK=false)
VITE_API_BASE=http://localhost:8000
```

---

## Pages

| Route | Page |
|---|---|
| `/` | Home — hero, stats, pipeline, robustness explainer |
| `/detect` | Detector — drag-and-drop upload, model selector, verdict, Grad-CAM |
| `/robustness-lab` | Robustness Lab — accuracy vs CRF chart, compression slider, cross-dataset table |
| `/models` | Models — backbone cards, radar chart, transfer learning diagram |
| `/about` | About — problem statement, objectives, datasets, team, timeline |

---

## Project Structure

```
src/
├── api/
│   └── client.ts          # API layer (mock + real endpoints)
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── SectionHeading.tsx
│   ├── VerdictBadge.tsx
│   ├── ConfidenceGauge.tsx
│   ├── ChartCard.tsx
│   ├── StepProgress.tsx
│   └── UploadDropzone.tsx
├── pages/
│   ├── Home.tsx
│   ├── Detect.tsx
│   ├── RobustnessLab.tsx
│   ├── Models.tsx
│   └── About.tsx
├── App.tsx                # Router + layout
├── main.tsx
└── index.css              # Tailwind + custom utilities
```

---

## Connecting the FastAPI Backend

1. Set `VITE_USE_MOCK=false` in `.env`.
2. Set `VITE_API_BASE=http://localhost:8000` (or your deployed URL).
3. Implement these endpoints in FastAPI:

### `POST /api/predict`
**Form data:** `file` (video), `model` (string), `compression_aware` (bool)  
**Response:**
```json
{
  "label": "FAKE" | "REAL",
  "confidence": 87.3,
  "inferenceMs": 214,
  "frameScores": [0.12, 0.89, 0.91, ...],
  "frames": [
    { "index": 0, "faceUrl": "/static/face_0.jpg", "heatmapUrl": "/static/heat_0.jpg" }
  ]
}
```

### `GET /api/robustness`
Returns `RobustnessData` — see `src/api/client.ts` for the full TypeScript type.

### `GET /api/cross-dataset`
Returns array of `{ model, accuracy, f1, auc }`.

### `GET /api/models`
Returns array of `ModelStat` — see `src/api/client.ts`.

> **CORS:** Add `fastapi.middleware.cors.CORSMiddleware` to your FastAPI app and allow `http://localhost:5173`.

---

## Color Theme Tokens (Tailwind)

| Token | Hex | Usage |
|---|---|---|
| `navy-950` | `#070F24` | Page background |
| `navy-900` | `#0B1733` | Section backgrounds |
| `navy-800` | `#12244A` | Cards / surfaces |
| `navy-700` | `#1C3466` | Borders, hover surfaces |
| `copper-500` | `#D9792F` | Primary accent |
| `copper-400` | `#E8935A` | Hover / secondary |
| `copper-300` | `#F0B48A` | Soft highlights |
| `cream-100` | `#F6E9DC` | Primary text |
| `slate-300` | `#A9B4CC` | Muted text |
| `success` | `#4FB286` | REAL verdict |
| `danger` | `#E5584F` | FAKE verdict |
