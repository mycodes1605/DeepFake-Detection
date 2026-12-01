import { motion } from 'framer-motion'
import { Check, Loader2 } from 'lucide-react'

export interface Step {
  label: string
  detail?: string
}

interface Props {
  steps: Step[]
  current: number // index of active step (-1 = not started, steps.length = done)
}

export default function StepProgress({ steps, current }: Props) {
  return (
    <div className="space-y-3">
      {steps.map((step, i) => {
        const done    = i < current
        const active  = i === current
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`flex items-start gap-3 p-3 rounded-xl border transition-all duration-300 ${
              done
                ? 'bg-success/8 border-success/30'
                : active
                ? 'bg-copper-500/8 border-copper-500/40'
                : 'bg-navy-800/40 border-navy-700/60'
            }`}
          >
            {/* icon */}
            <div className={`mt-0.5 w-6 h-6 flex-shrink-0 rounded-full flex items-center justify-center ${
              done    ? 'bg-success text-navy-950'
              : active  ? 'bg-copper-500/20 border border-copper-500'
              : 'bg-navy-700'
            }`}>
              {done   ? <Check size={13} />
              : active ? <Loader2 size={13} className="text-copper-400 animate-spin" />
              : <span className="text-xs text-slate-300">{i + 1}</span>}
            </div>

            {/* label */}
            <div>
              <p className={`text-sm font-medium ${done ? 'text-success' : active ? 'text-copper-300' : 'text-slate-300'}`}>
                {step.label}
              </p>
              {active && step.detail && (
                <p className="text-xs text-slate-300 mt-0.5">{step.detail}</p>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
