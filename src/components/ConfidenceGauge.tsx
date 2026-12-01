import { motion } from 'framer-motion'

interface Props { value: number; label?: string } // value 0–100

export default function ConfidenceGauge({ value, label = 'Confidence' }: Props) {
  const radius = 54
  const circ   = 2 * Math.PI * radius
  const half   = circ / 2 // semi-circle arc length
  const offset = half - (value / 100) * half

  const color = value >= 70 ? '#E5584F' : value >= 45 ? '#D9792F' : '#4FB286'

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-36 h-20 overflow-hidden">
        <svg viewBox="0 0 128 72" className="w-full">
          {/* track */}
          <path
            d="M 8 68 A 56 56 0 0 1 120 68"
            fill="none"
            stroke="#1C3466"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* fill */}
          <motion.path
            d="M 8 68 A 56 56 0 0 1 120 68"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={half}
            initial={{ strokeDashoffset: half }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        {/* value */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <motion.span
            className="text-2xl font-heading font-bold text-cream-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {Math.round(value)}%
          </motion.span>
        </div>
      </div>
      <span className="text-xs text-slate-300 uppercase tracking-widest">{label}</span>
    </div>
  )
}
