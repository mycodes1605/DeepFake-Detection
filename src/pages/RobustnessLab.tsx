import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts'
import { TrendingUp, Award } from 'lucide-react'
import Card from '../components/Card'
import ChartCard from '../components/ChartCard'
import {
  getRobustnessResults, getCrossDatasetResults,
  type RobustnessData, type CrossDatasetRow,
} from '../api/client'

type Metric = 'accuracy' | 'f1' | 'auc'
type ModelOpt = 'xception' | 'efficientnet_b0' | 'resnet50'

const MODEL_LABELS: Record<ModelOpt, string> = {
  xception:        'Xception',
  efficientnet_b0: 'EfficientNet-B0',
  resnet50:        'ResNet50',
}
const METRIC_LABELS: Record<Metric, string> = {
  accuracy: 'Accuracy',
  f1:       'F1 Score',
  auc:      'ROC-AUC',
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-navy-800 border border-navy-700 rounded-xl px-3 py-2 text-xs space-y-1">
      <p className="text-slate-300 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {(p.value * 100).toFixed(1)}%
        </p>
      ))}
    </div>
  )
}

// ── Side-by-side compression slider ─────────────────────────────────────────
function CompressionSlider() {
  const [pos, setPos] = useState(50)
  const divRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  function getX(e: MouseEvent | TouchEvent) {
    const r = divRef.current!.getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    return Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100))
  }

  useEffect(() => {
    const move  = (e: MouseEvent | TouchEvent) => { if (dragging.current) setPos(getX(e)) }
    const up    = () => { dragging.current = false }
    window.addEventListener('mousemove', move)
    window.addEventListener('touchmove', move)
    window.addEventListener('mouseup', up)
    window.addEventListener('touchend', up)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('touchend', up)
    }
  }, [])

  // SVG-based face representations
  const rawFace = `<svg xmlns='http://www.w3.org/2000/svg' width='320' height='220'>
    <rect width='320' height='220' fill='%230B1733'/>
    <ellipse cx='160' cy='100' rx='70' ry='82' fill='%231C3466' stroke='%234FB286' stroke-width='1.5'/>
    <circle cx='135' cy='88' r='12' fill='%2312244A' stroke='%234FB286' stroke-width='1'/>
    <circle cx='185' cy='88' r='12' fill='%2312244A' stroke='%234FB286' stroke-width='1'/>
    <path d='M125 128 Q160 150 195 128' stroke='%234FB286' stroke-width='2.5' fill='none' stroke-linecap='round'/>
    <text x='50%' y='198' text-anchor='middle' fill='%234FB286' font-size='13' font-family='Inter' font-weight='600'>Raw (Pristine)</text>
  </svg>`

  const compressedFace = `<svg xmlns='http://www.w3.org/2000/svg' width='320' height='220'>
    <rect width='320' height='220' fill='%230B1733'/>
    <filter id='blur'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' result='noise'/><feColorMatrix type='saturate' values='0' in='noise' result='gray'/><feBlend in='SourceGraphic' in2='gray' mode='multiply'/><feGaussianBlur stdDeviation='1.2'/></filter>
    <ellipse cx='160' cy='100' rx='70' ry='82' fill='%231C3466' stroke='%23E5584F' stroke-width='1.5' filter='url(%23blur)'/>
    <circle cx='135' cy='88' r='12' fill='%2312244A' stroke='%23E5584F' stroke-width='1'/>
    <circle cx='185' cy='88' r='12' fill='%2312244A' stroke='%23E5584F' stroke-width='1'/>
    <path d='M125 128 Q160 150 195 128' stroke='%23E5584F' stroke-width='2.5' fill='none' stroke-linecap='round'/>
    <rect x='80' y='40' width='160' height='4' rx='2' fill='%23E5584F' opacity='0.3'/>
    <rect x='80' y='80' width='160' height='2' rx='1' fill='%23E5584F' opacity='0.2'/>
    <rect x='80' y='120' width='160' height='3' rx='1' fill='%23E5584F' opacity='0.25'/>
    <text x='50%' y='198' text-anchor='middle' fill='%23E5584F' font-size='13' font-family='Inter' font-weight='600'>CRF 40 (Heavy)</text>
  </svg>`

  return (
    <div className="select-none">
      <div
        ref={divRef}
        className="relative w-full h-[220px] rounded-2xl overflow-hidden border border-navy-700 cursor-ew-resize"
        onMouseDown={() => { dragging.current = true }}
        onTouchStart={() => { dragging.current = true }}
        aria-label="Compression comparison slider"
        role="slider"
        aria-valuenow={Math.round(pos)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* Raw (left) */}
        <img
          src={`data:image/svg+xml,${rawFace}`}
          alt="Raw pristine face frame"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Compressed (right, clipped) */}
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img
            src={`data:image/svg+xml,${compressedFace}`}
            alt="Heavily compressed face frame at CRF 40"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        {/* Divider line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-copper-400 shadow-copper-glow-sm"
          style={{ left: `${pos}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-navy-800 border-2 border-copper-400 flex items-center justify-center shadow-copper-glow-sm">
            <div className="text-copper-400 text-[9px] font-bold">◀▶</div>
          </div>
        </div>
        {/* Labels */}
        <div className="absolute top-2 left-2 bg-navy-900/80 rounded-lg px-2 py-0.5 text-[10px] text-success font-semibold">Raw</div>
        <div className="absolute top-2 right-2 bg-navy-900/80 rounded-lg px-2 py-0.5 text-[10px] text-danger font-semibold">CRF 40</div>
      </div>
      <p className="text-xs text-slate-300 text-center mt-2">Drag the slider to compare raw vs heavily-compressed frame quality</p>
    </div>
  )
}

// ── Cross-dataset table ──────────────────────────────────────────────────────
function CrossDatasetTable({ rows }: { rows: CrossDatasetRow[] }) {
  const best = {
    accuracy: Math.max(...rows.map(r => r.accuracy)),
    f1:       Math.max(...rows.map(r => r.f1)),
    auc:      Math.max(...rows.map(r => r.auc)),
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-navy-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-navy-800/80 border-b border-navy-700">
            <th className="px-5 py-3 text-left text-xs uppercase tracking-widest text-slate-300">Model</th>
            <th className="px-5 py-3 text-right text-xs uppercase tracking-widest text-slate-300">Accuracy</th>
            <th className="px-5 py-3 text-right text-xs uppercase tracking-widest text-slate-300">F1 Score</th>
            <th className="px-5 py-3 text-right text-xs uppercase tracking-widest text-slate-300">ROC-AUC</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={r.model}
              className={`border-b border-navy-700/60 ${i % 2 === 0 ? 'bg-navy-800/30' : 'bg-navy-800/10'}`}
            >
              <td className="px-5 py-3 text-cream-100 font-medium">{r.model}</td>
              {(['accuracy', 'f1', 'auc'] as const).map(col => {
                const val    = r[col]
                const isBest = val === best[col]
                return (
                  <td key={col} className={`px-5 py-3 text-right font-mono text-sm ${isBest ? 'text-copper-300 font-bold' : 'text-slate-300'}`}>
                    {isBest && <Award size={11} className="inline mr-1 text-copper-400" />}
                    {(val * 100).toFixed(1)}%
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function RobustnessLab() {
  const [data,       setData]       = useState<RobustnessData | null>(null)
  const [crossRows,  setCrossRows]  = useState<CrossDatasetRow[]>([])
  const [loading,    setLoading]    = useState(true)
  const [metric,     setMetric]     = useState<Metric>('accuracy')
  const [modelKey,   setModelKey]   = useState<ModelOpt>('xception')

  useEffect(() => {
    Promise.all([getRobustnessResults(), getCrossDatasetResults()])
      .then(([d, c]) => { setData(d); setCrossRows(c) })
      .finally(() => setLoading(false))
  }, [])

  const chartData = data?.[modelKey]?.[metric] ?? []

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-10">
        <div>
          <span className="text-xs font-semibold tracking-[0.18em] uppercase text-copper-400">Experiment</span>
          <h1 className="font-heading text-4xl font-bold text-cream-100 mt-2">
            Robustness <span className="copper-text">Lab</span>
          </h1>
          <p className="text-slate-300 mt-3 max-w-xl">
            Compare standard fine-tuning vs. compression-aware training across all compression levels and backbones.
          </p>
        </div>
        {/* Demo data badge */}
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-copper-500/40 bg-copper-500/10 text-copper-400 self-start mt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-copper-400" />
          Demo data
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-10 h-10 rounded-full border-2 border-navy-700 border-t-copper-500 animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* ── Selectors ─────────────────────────────────────────────── */}
          <Card className="p-5">
            <div className="flex flex-wrap gap-6 items-end">
              {/* Model */}
              <div>
                <label className="block text-xs text-slate-300 uppercase tracking-widest mb-2">Backbone</label>
                <div className="flex gap-2">
                  {(Object.keys(MODEL_LABELS) as ModelOpt[]).map(k => (
                    <button
                      key={k}
                      onClick={() => setModelKey(k)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                        modelKey === k
                          ? 'bg-copper-500/15 border border-copper-500/50 text-copper-300'
                          : 'bg-navy-800 border border-navy-700 text-slate-300 hover:border-navy-600'
                      }`}
                    >
                      {MODEL_LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
              {/* Metric */}
              <div>
                <label className="block text-xs text-slate-300 uppercase tracking-widest mb-2">Metric</label>
                <div className="flex gap-2">
                  {(Object.keys(METRIC_LABELS) as Metric[]).map(k => (
                    <button
                      key={k}
                      onClick={() => setMetric(k)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                        metric === k
                          ? 'bg-copper-500/15 border border-copper-500/50 text-copper-300'
                          : 'bg-navy-800 border border-navy-700 text-slate-300 hover:border-navy-600'
                      }`}
                    >
                      {METRIC_LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* ── Main chart ────────────────────────────────────────────── */}
          <motion.div
            key={`${modelKey}-${metric}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ChartCard
              title={`${MODEL_LABELS[modelKey]} · ${METRIC_LABELS[metric]} vs Compression`}
              subtitle="Standard fine-tuning (dashed) vs. Compression-aware training (solid)"
            >
              <div className="flex items-center gap-4 mb-4 text-xs flex-wrap">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block w-6 h-0.5 bg-copper-500 rounded" />
                  <span className="text-copper-300">Compression-aware</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block w-6 h-0.5 bg-slate-300 rounded border-dashed border-t border-slate-300" />
                  <span className="text-slate-300">Standard fine-tuning</span>
                </span>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData} margin={{ top: 4, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1C3466" />
                  <XAxis dataKey="compression" stroke="#A9B4CC" tick={{ fontSize: 11 }} />
                  <YAxis
                    domain={[0.5, 1]}
                    ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1.0]}
                    tickFormatter={v => `${(v * 100).toFixed(0)}%`}
                    stroke="#A9B4CC"
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ display: 'none' }} />
                  <Line
                    type="monotone"
                    dataKey="aware"
                    name="Compression-aware"
                    stroke="#D9792F"
                    strokeWidth={2.5}
                    dot={{ fill: '#D9792F', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="standard"
                    name="Standard"
                    stroke="#A9B4CC"
                    strokeWidth={1.5}
                    strokeDasharray="5 3"
                    dot={{ fill: '#A9B4CC', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-xs text-slate-300 mt-3 flex items-center gap-1">
                <TrendingUp size={12} className="text-copper-400" />
                Compression-aware training consistently outperforms standard fine-tuning at higher CRF values.
              </p>
            </ChartCard>
          </motion.div>

          {/* ── Compression slider ────────────────────────────────────── */}
          <Card className="p-6">
            <h3 className="font-heading text-lg font-semibold text-cream-100 mb-1">Visual Quality Comparison</h3>
            <p className="text-slate-300 text-sm mb-5">See how aggressive H.264 compression degrades the face frame that the model receives.</p>
            <CompressionSlider />
          </Card>

          {/* ── Cross-dataset table ───────────────────────────────────── */}
          <Card className="p-6">
            <h3 className="font-heading text-lg font-semibold text-cream-100 mb-1">Cross-Dataset Generalisation</h3>
            <p className="text-slate-300 text-sm mb-5">
              Models trained on FaceForensics++ and evaluated on Celeb-DF (unseen domain).
              <span className="text-copper-300"> Highlighted values</span> are best-in-column.
            </p>
            <CrossDatasetTable rows={crossRows} />
          </Card>
        </div>
      )}
    </div>
  )
}
