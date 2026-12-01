import { ButtonHTMLAttributes, ReactNode } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'copper' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const sizes = { sm: 'px-4 py-1.5 text-sm', md: 'px-6 py-2.5 text-sm', lg: 'px-8 py-3.5 text-base' }

export default function Button({ variant = 'copper', size = 'md', children, className = '', ...props }: Props) {
  const base = `inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${sizes[size]}`
  const variants = {
    copper:  'btn-copper',
    outline: 'btn-outline',
    ghost:   'text-slate-300 hover:text-cream-100 hover:bg-navy-800',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
