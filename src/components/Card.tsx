import { ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  hover?: boolean
}

export default function Card({ children, className = '', hover = false }: Props) {
  return (
    <div
      className={`card ${hover ? 'hover:border-copper-500/40 hover:shadow-copper-glow-sm transition-all duration-300' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
