import { ReactNode } from 'react'
import Card from './Card'

interface Props {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}

export default function ChartCard({ title, subtitle, children, className = '' }: Props) {
  return (
    <Card className={`p-6 ${className}`}>
      <div className="mb-4">
        <h3 className="font-heading text-lg font-semibold text-cream-100">{title}</h3>
        {subtitle && <p className="text-slate-300 text-sm mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </Card>
  )
}
