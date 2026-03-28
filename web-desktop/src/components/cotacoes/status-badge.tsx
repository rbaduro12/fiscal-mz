import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: 'RASCUNHO' | 'ENVIADA' | 'ACEITE' | 'REJEITADA' | 'CONVERTIDA' | 'EXPIRADA' | string
  className?: string
}

const statusConfig = {
  RASCUNHO: {
    label: 'Rascunho',
    className: 'bg-[#f1f5f9] text-[#475569] border-[#e2e8f0]',
    dot: 'bg-[#64748b]',
  },
  ENVIADA: {
    label: 'Enviada',
    className: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]',
    dot: 'bg-[#1e40af]',
  },
  ACEITE: {
    label: 'Aceite',
    className: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]',
    dot: 'bg-[#065f46]',
  },
  REJEITADA: {
    label: 'Rejeitada',
    className: 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]',
    dot: 'bg-[#991b1b]',
  },
  CONVERTIDA: {
    label: 'Convertida',
    className: 'bg-[#f3e8ff] text-[#7c3aed] border-[#c4b5fd]',
    dot: 'bg-[#7c3aed]',
  },
  EXPIRADA: {
    label: 'Expirada',
    className: 'bg-[#fef3c7] text-[#92400e] border-[#fcd34d]',
    dot: 'bg-[#92400e]',
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status as keyof typeof statusConfig] || {
    label: status,
    className: 'bg-[#f1f5f9] text-[#475569] border-[#e2e8f0]',
    dot: 'bg-[#64748b]',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  )
}
