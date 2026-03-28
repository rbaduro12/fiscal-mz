import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

interface FiscalCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export function FiscalCard({ children, className, hover = false }: FiscalCardProps) {
  return (
    <div
      className={cn(
        'bg-white border border-[#e2e8f0] rounded-xl p-6 shadow-sm',
        hover && 'hover:shadow-md transition-shadow cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  )
}

interface FiscalCardHeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
}

export function FiscalCardHeader({ title, subtitle, action }: FiscalCardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-lg font-bold text-[#0f172a]">{title}</h3>
        {subtitle && <p className="text-sm text-[#64748b] mt-1">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

interface FiscalCardFooterProps {
  children: ReactNode
}

export function FiscalCardFooter({ children }: FiscalCardFooterProps) {
  return (
    <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-[#e2e8f0]">
      {children}
    </div>
  )
}
