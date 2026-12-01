import { ShieldCheck, ShieldX } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Verdict } from '../api/client'

export default function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const fake = verdict === 'FAKE'
  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`inline-flex items-center gap-3 px-6 py-4 rounded-2xl border-2 ${
        fake
          ? 'bg-danger/10 border-danger text-danger'
          : 'bg-success/10 border-success text-success'
      }`}
    >
      {fake ? <ShieldX size={28} /> : <ShieldCheck size={28} />}
      <div>
        <div className="text-2xl font-heading font-bold">{verdict}</div>
        <div className="text-xs opacity-70 font-body">
          {fake ? 'Manipulated content detected' : 'Authentic content'}
        </div>
      </div>
    </motion.div>
  )
}
