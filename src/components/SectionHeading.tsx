import { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface Props {
  eyebrow?: string
  title: ReactNode
  subtitle?: string
  center?: boolean
}

export default function SectionHeading({ eyebrow, title, subtitle, center = false }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5 }}
      className={`mb-10 ${center ? 'text-center' : ''}`}
    >
      {eyebrow && (
        <span className="inline-block text-xs font-semibold tracking-[0.18em] uppercase text-copper-400 mb-3">
          {eyebrow}
        </span>
      )}
      <h2 className="font-heading text-3xl sm:text-4xl font-bold text-cream-100 leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}
