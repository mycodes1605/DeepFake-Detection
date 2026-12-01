import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend,
} from 'recharts'
import { Zap, Layers, Target, Clock } from 'lucide-react'
import Card from '../components/Card'
import { getModelStats, type ModelStat } from '../api/client'

const COLORS = ['#D9792F', '#E8935A', '#F0B48A']

function RadarTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-navy-800 border border-navy-700 rounded-xl px-3 py-2 text-xs">
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

// Transfer learning diagram
function TransferDiagram() {
  const frozenLayers  = ['Conv Block 1', 'Conv Block 2', 'Conv Block 3', 'BatchNorm Layers']
  const tunedLayers   = ['Conv Block 4', 'Conv Block 5', 'Global AvgPool', 'Dense + Softmax']

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Frozen */}
      <div className="rounded-2xl border border-navy-700 bg-navy-800/60 p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-3 h-3 rounded-full bg-slate-300" />
          <span className="text-sm font-semibold text-slate-300">Frozen Layers</span>
          <span className="ml-auto text-xs text-slate-300 bg-navy-700 rounded-full px-2 py-0.5">
            ImageNet weights
          </span>
        </div>
        <div className="space-y-2">
          {frozenLayers.map((l, i) => (
            <motion.div
              key={l}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="flex items-center gap-2 bg-navy-700/50 rounded-lg px-3 py-2"
            >
              <Layers size={12} className="text-slate-300 flex-shrink-0" />
              <span className="text-xs text-slate-300">{l}</span>
              <div className="ml-auto w-3 h-3 rounded-full border border-slate-300/40" title="Frozen" />
            </motion.div>
          ))}
        </div>
        <p className="text-[11px] text-slate-300 mt-3">
          Weights locked — retain generic feature detectors (edges, textures, shapes) learned on ImageNet.
        </p>
      </div>

      {/* Fine-tuned */}
      <div className="rounded-2xl border border-copper-500/30 bg-copper-500/5 p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-3 h-3 rounded-full bg-copper-500" />
          <span className="text-sm font-semibold text-copper-300">Fine-tuned Layers</span>
          <span className="ml-auto text-xs text-copper-400 bg-copper-500/10 rounded-full px-2 py-0.5">
            Updated on FF++
          </span>
        </div>
        <div className="space-y-2">
          {tunedLayers.map((l, i) => (
            <motion.div
              key={l}
              initial={{ opacity: 0, x: 10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="flex items-center gap-2 bg-copper-500/8 border border-copper-500/20 rounded-lg px-3 py-2"
            >
              <Target size={12} className="text-copper-400 flex-shrink-0" />
              <span className="text-xs text-copper-300">{l}</span>
              <div className="ml-auto w-3 h-3 rounded-full bg-copper-500/40 border border-copper-500" title="Trainable" />
            </motion.div>
          ))}
        </div>
        <p className="text-[11px] text-copper-300/70 mt-3">
          Weights updated — learn deepfake-specific artefacts and compression-domain features.
        </p>
      </div>
    </div>
  )
}

export default function Models() {
  const [stats,   setStats]   = useState<ModelStat[]>([])
  const [loading, setLoading] = useState(true)
  const [active,  setActive]  = useState<string | null>(null)

  useEffect(() => {
    getModelStats()
      .then(s => {
        // Keep only the 3 specified models
        const three = s.filter(m => m.key !== 'mobilenet_v2')
        setStats(three)
        setActive(three[0]?.name ?? null)
      })
      .finally(() => setLoading(false))
  }, [])

  // Radar data: all axes normalised 0–100
  // Accuracy, AUC, F1 are already 0–100
  // Speed: invert inferenceMs so faster = higher; cap to 0–100
  // Efficiency: invert param count so smaller = higher; cap to 0–100
  const radarData = [
    'Accuracy', 'AUC', 'F1', 'Speed', 'Efficiency',
  ].map(metric => {
    const out: Record<string, number | string> = { metric }
    stats.forEach(s => {
      if (metric === 'Accuracy')   out[s.name] = s.accuracy
      if (metric === 'AUC')        out[s.name] = s.auc
      if (metric === 'F1')         out[s.name] = s.f1
      if (metric === 'Speed')      out[s.name] = Math.min(100, Math.max(0, 100 - s.inferenceMs * 1.5))
      if (metric === 'Efficiency') out[s.name] = Math.min(100, Math.max(0, 100 - parseFloat(s.params) * 3))
    })
    return out
  })

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-10">
        <div>
          <span className="text-xs font-semibold tracking-[0.18em] uppercase text-copper-400">Architecture</span>
          <h1 className="font-heading text-4xl font-bold text-cream-100 mt-2">
            Backbone <span className="copper-text">Models</span>
          </h1>
          <p className="text-slate-300 mt-3 max-w-xl">
            Three pretrained CNN backbones evaluated for deepfake detection under compression.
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
        <div className="space-y-10">
          {/* ── Model cards ───────────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {stats.map((s, i) => (
              <motion.div
                key={s.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="h-full"
              >
                <button
                  onClick={() => setActive(a => a === s.name ? null : s.name)}
                  className={`w-full h-full text-left rounded-2xl border p-5 transition-all duration-300 flex flex-col ${
                    active === s.name
                      ? 'border-copper-500/60 bg-copper-500/8 shadow-copper-glow-sm'
                      : 'border-navy-700 bg-navy-800 hover:border-navy-600'
                  }`}
                >
                  {/* Color dot */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                    {active === s.name && (
                      <span className="text-[10px] text-copper-400 bg-copper-500/10 rounded-full px-2 py-0.5">Selected</span>
                    )}
                  </div>
                  <h3 className="font-heading text-base font-bold text-cream-100 mb-3">{s.name}</h3>

                  <div className="space-y-2 flex-1">
                    {[
                      { icon: Layers, label: 'Params',    val: s.params },
                      { icon: Target, label: 'Input',     val: s.inputSize },
                      { icon: Zap,    label: 'Accuracy',  val: `${s.accuracy}%` },
                      { icon: Target, label: 'AUC',       val: `${s.auc}%` },
                      { icon: Clock,  label: 'Inference', val: `${s.inferenceMs} ms` },
                    ].map(({ icon: Icon, label, val }) => (
                      <div key={label} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Icon size={11} />
                          <span>{label}</span>
                        </div>
                        <span className="text-cream-100 font-medium">{val}</span>
                      </div>
                    ))}
                  </div>

                  {/* Fine-tuned layer bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] text-slate-300 mb-1">
                      <span>Fine-tuned layers</span>
                      <span>{s.fineTuned} / {s.layers}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-navy-700 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: COLORS[i] }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(s.fineTuned / s.layers) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: i * 0.08 }}
                      />
                    </div>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>

          {/* ── Radar chart ───────────────────────────────────────────── */}
          <Card className="p-6">
            <h3 className="font-heading text-lg font-semibold text-cream-100 mb-1">Model Comparison Radar</h3>
            <p className="text-slate-300 text-sm mb-5">
              Accuracy · AUC · F1 · Speed (inverted ms) · Efficiency (inverted params)
            </p>
            <ResponsiveContainer width="100%" height={340}>
              <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                <PolarGrid stroke="#1C3466" />
                <PolarAngleAxis
                  dataKey="metric"
                  tick={(props: any) => {
                    const { x, y, payload } = props
                    const isTop = payload.value === 'Accuracy'
                    return (
                      <text
                        x={x}
                        y={y}
                        dy={isTop ? -8 : 4}
                        textAnchor="middle"
                        fill="#A9B4CC"
                        fontSize={12}
                      >
                        {payload.value}
                      </text>
                    )
                  }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tickCount={6}
                  tick={{ fill: '#A9B4CC', fontSize: 9 }}
                />
                {stats.map((s, i) => (
                  <Radar
                    key={s.name}
                    name={s.name}
                    dataKey={s.name}
                    stroke={COLORS[i]}
                    fill={COLORS[i]}
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                ))}
                <Tooltip content={<RadarTooltip />} />
                <Legend wrapperStyle={{ color: '#A9B4CC', fontSize: 12, paddingTop: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>

          {/* ── Transfer learning diagram ─────────────────────────────── */}
          <Card className="p-6">
            <h3 className="font-heading text-lg font-semibold text-cream-100 mb-1">Transfer Learning Strategy</h3>
            <p className="text-slate-300 text-sm mb-5">
              Lower layers (frozen) retain ImageNet knowledge. Upper layers (fine-tuned) adapt to deepfake artefacts and compression noise.
            </p>
            <TransferDiagram />
          </Card>
        </div>
      )}
    </div>
  )
}
