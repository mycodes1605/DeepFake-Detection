// ---------------------------------------------------------------------------
// src/api.ts — mock API layer for the Detect page.
// Replace the body of analyzeVideo with a real fetch() when the FastAPI
// backend is ready. The function signature stays identical.
// ---------------------------------------------------------------------------

export type Verdict  = 'FAKE' | 'REAL'
export type ModelKey = 'xception' | 'efficientnet_b0' | 'resnet50'

export interface AnalyzeResult {
  label:       Verdict
  confidence:  number   // 0–100 %
  inferenceMs: number   // milliseconds
}

// Simulates the POST /api/predict endpoint.
// file and model are accepted so the real implementation can pass them through
// without any call-site changes.
export async function analyzeVideo(
  _file:  File,
  _model: ModelKey,
): Promise<AnalyzeResult> {
  // ── Mock: 2-second delay then random result ──────────────────────────────
  await new Promise(resolve => setTimeout(resolve, 2000))

  // Randomly decide verdict (55 % chance of FAKE to keep it interesting)
  const label: Verdict = Math.random() < 0.55 ? 'FAKE' : 'REAL'

  const confidence =
    label === 'FAKE'
      ? 68 + Math.random() * 28        // 68 – 96 %
      : 54 + Math.random() * 40        // 54 – 94 %

  const inferenceMs = 140 + Math.random() * 360   // 140 – 500 ms

  return {
    label,
    confidence: Math.round(confidence * 10) / 10,
    inferenceMs: Math.round(inferenceMs),
  }

  // ── Real backend (uncomment and fill in when FastAPI is ready) ───────────
  // const form = new FormData()
  // form.append('file',  _file)
  // form.append('model', _model)
  // const res = await fetch('http://localhost:8000/api/predict', {
  //   method: 'POST',
  //   body:   form,
  // })
  // if (!res.ok) throw new Error(await res.text())
  // return res.json()
}
