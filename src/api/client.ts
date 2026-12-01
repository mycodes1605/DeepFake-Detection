// ---------------------------------------------------------------------------
// API client
// When VITE_USE_MOCK=true  → returns realistic mock data with a fake delay.
// When VITE_USE_MOCK=false → hits the real FastAPI backend at VITE_API_BASE.
// ---------------------------------------------------------------------------

const USE_MOCK  = import.meta.env.VITE_USE_MOCK !== 'false'
const API_BASE  = import.meta.env.VITE_API_BASE ?? 'http://localhost:8000'

function delay(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

// ── Types ───────────────────────────────────────────────────────────────────

export type Verdict = 'FAKE' | 'REAL'
export type ModelKey = 'xception' | 'efficientnet_b0' | 'resnet50'

export interface FrameResult {
  index:      number
  faceUrl:    string
  heatmapUrl: string
}

export interface PredictResponse {
  label:       Verdict
  confidence:  number   // 0–100
  inferenceMs: number
  frameScores: number[] // per-frame fake probability 0–1
  frames:      FrameResult[]
}

export interface RobustnessPoint {
  compression: string
  standard:    number
  aware:       number
}

export interface RobustnessData {
  [model: string]: {
    accuracy: RobustnessPoint[]
    f1:       RobustnessPoint[]
    auc:      RobustnessPoint[]
  }
}

export interface ModelStat {
  key:        ModelKey | 'mobilenet_v2'
  name:       string
  params:     string
  inputSize:  string
  accuracy:   number
  auc:        number
  f1:         number
  inferenceMs: number
  layers:     number
  fineTuned:  number
}

export interface CrossDatasetRow {
  model:       string
  accuracy:    number
  f1:          number
  auc:         number
}

// ── Mock helpers ─────────────────────────────────────────────────────────────

function makeFakeFrameScores(label: Verdict, n = 32): number[] {
  return Array.from({ length: n }, (_, i) => {
    const base = label === 'FAKE' ? 0.72 : 0.18
    return Math.min(1, Math.max(0, base + (Math.random() - 0.5) * 0.3 + Math.sin(i / 4) * 0.08))
  })
}

// Placeholder coloured SVG faces (data URIs) so the UI renders without real images
function svgFace(hue: string, label: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='224' height='224'>
    <rect width='224' height='224' fill='%2312244A'/>
    <ellipse cx='112' cy='100' rx='60' ry='72' fill='%231C3466' stroke='${hue}' stroke-width='2'/>
    <circle cx='92'  cy='88'  r='10' fill='${hue}'/>
    <circle cx='132' cy='88'  r='10' fill='${hue}'/>
    <path d='M88 128 Q112 148 136 128' stroke='${hue}' stroke-width='3' fill='none' stroke-linecap='round'/>
    <text x='50%' y='200' text-anchor='middle' fill='${hue}' font-size='14' font-family='Inter'>${label}</text>
  </svg>`
  return `data:image/svg+xml,${svg}`
}

function svgHeatmap(i: number) {
  const opacity = (0.4 + (i % 5) * 0.1).toFixed(2)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='224' height='224'>
    <rect width='224' height='224' fill='%2312244A'/>
    <radialGradient id='g' cx='50%' cy='45%' r='50%'>
      <stop offset='0%' stop-color='%23E5584F' stop-opacity='${opacity}'/>
      <stop offset='60%' stop-color='%23D9792F' stop-opacity='0.3'/>
      <stop offset='100%' stop-color='%2312244A' stop-opacity='0'/>
    </radialGradient>
    <ellipse cx='112' cy='100' rx='60' ry='72' fill='%231C3466'/>
    <ellipse cx='112' cy='90' rx='55' ry='65' fill='url(%23g)'/>
    <text x='50%' y='210' text-anchor='middle' fill='%23F0B48A' font-size='12' font-family='Inter'>Frame ${i}</text>
  </svg>`
  return `data:image/svg+xml,${svg}`
}

// ── analyzeVideo ─────────────────────────────────────────────────────────────

export async function analyzeVideo(
  file: File,
  model: ModelKey,
  compressionAware: boolean,
): Promise<PredictResponse> {
  if (USE_MOCK) {
    // Simulate multi-step processing time
    await delay(3200)
    const label: Verdict = Math.random() > 0.45 ? 'FAKE' : 'REAL'
    const confidence = label === 'FAKE'
      ? 70 + Math.random() * 25
      : 55 + Math.random() * 38
    const frameScores = makeFakeFrameScores(label)
    const frames: FrameResult[] = Array.from({ length: 8 }, (_, i) => ({
      index:      i * 4,
      faceUrl:    svgFace(label === 'FAKE' ? '%23E5584F' : '%234FB286', `Frame ${i * 4}`),
      heatmapUrl: svgHeatmap(i * 4),
    }))
    return { label, confidence: Math.round(confidence * 10) / 10, inferenceMs: 180 + Math.random() * 320, frameScores, frames }
  }

  const form = new FormData()
  form.append('file', file)
  form.append('model', model)
  form.append('compression_aware', String(compressionAware))
  const res = await fetch(`${API_BASE}/api/predict`, { method: 'POST', body: form })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

// ── getRobustnessResults ──────────────────────────────────────────────────────

export async function getRobustnessResults(): Promise<RobustnessData> {
  if (USE_MOCK) {
    await delay(600)
    const compressions = ['Raw', 'CRF18', 'CRF23', 'CRF28', 'CRF35', 'CRF40']
    const models = ['xception', 'efficientnet_b0', 'resnet50']
    const data: RobustnessData = {}

    for (const m of models) {
      const baseAcc = m === 'xception' ? 0.96 : m === 'efficientnet_b0' ? 0.94 : 0.91
      data[m] = {
        accuracy: compressions.map((c, i) => ({
          compression: c,
          standard: Math.max(0.6, baseAcc - i * 0.045 + (Math.random() - 0.5) * 0.02),
          aware:    Math.max(0.68, baseAcc - i * 0.025 + (Math.random() - 0.5) * 0.015),
        })),
        f1: compressions.map((c, i) => ({
          compression: c,
          standard: Math.max(0.58, baseAcc - 0.01 - i * 0.047 + (Math.random() - 0.5) * 0.025),
          aware:    Math.max(0.66, baseAcc - 0.01 - i * 0.027 + (Math.random() - 0.5) * 0.015),
        })),
        auc: compressions.map((c, i) => ({
          compression: c,
          standard: Math.max(0.62, baseAcc + 0.01 - i * 0.038 + (Math.random() - 0.5) * 0.015),
          aware:    Math.max(0.72, baseAcc + 0.01 - i * 0.018 + (Math.random() - 0.5) * 0.01),
        })),
      }
    }
    return data
  }

  const res = await fetch(`${API_BASE}/api/robustness`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

// ── getCrossDatasetResults ────────────────────────────────────────────────────

export async function getCrossDatasetResults(): Promise<CrossDatasetRow[]> {
  if (USE_MOCK) {
    await delay(400)
    return [
      { model: 'Xception',         accuracy: 0.823, f1: 0.811, auc: 0.869 },
      { model: 'EfficientNet-B0',  accuracy: 0.847, f1: 0.839, auc: 0.891 },
      { model: 'ResNet50',         accuracy: 0.794, f1: 0.779, auc: 0.842 },
      { model: 'MobileNetV2',      accuracy: 0.771, f1: 0.758, auc: 0.818 },
    ]
  }
  const res = await fetch(`${API_BASE}/api/cross-dataset`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

// ── getModelStats ─────────────────────────────────────────────────────────────

export async function getModelStats(): Promise<ModelStat[]> {
  if (USE_MOCK) {
    await delay(500)
    return [
      { key: 'xception',       name: 'Xception',        params: '22.9M', inputSize: '299×299', accuracy: 96.1, auc: 97.8, f1: 95.9, inferenceMs: 42,  layers: 71,  fineTuned: 36 },
      { key: 'efficientnet_b0',name: 'EfficientNet-B0', params: '5.3M',  inputSize: '224×224', accuracy: 94.3, auc: 96.2, f1: 94.0, inferenceMs: 28,  layers: 82,  fineTuned: 40 },
      { key: 'resnet50',       name: 'ResNet50',        params: '25.6M', inputSize: '224×224', accuracy: 91.7, auc: 93.5, f1: 91.2, inferenceMs: 35,  layers: 50,  fineTuned: 25 },
      { key: 'mobilenet_v2',   name: 'MobileNetV2',     params: '3.4M',  inputSize: '224×224', accuracy: 89.4, auc: 91.8, f1: 88.9, inferenceMs: 18,  layers: 53,  fineTuned: 20 },
    ]
  }
  const res = await fetch(`${API_BASE}/api/models`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
