import { cn } from '@/lib/utils'

type StatusType = 
  // Estados de Documentos
  | 'RASCUNHO' | 'EMITIDA' | 'ACEITE' | 'REJEITADA' | 'PAGA' | 'PROCESSADA' | 'ANULADA'
  // Estados de Cotação (legado/compatibility)
  | 'PENDENTE' | 'EM_NEGOCIACAO' | 'EXPIRADA' | 'FATURADA' | 'CONVERTIDA' | 'VENCIDA'
  // Estados de Pagamento
  | 'PAGO' | 'EM_PROCESSAMENTO' | 'FALHADO' | 'REEMBOLSADO' | 'PROCESSANDO' | 'CONCLUIDO'
  // Estados de Declaração IVA
  | 'VALIDA' | 'INVALIDA' | 'NAO_VALIDADA' | 'SUBMETIDA' | 'VALIDADA'
  // Estados Genéricos
  | 'ATIVO' | 'INATIVO' | 'SUCESSO' | 'ERRO' | 'AVISO' | 'INFO'

interface FiscalBadgeProps {
  status: StatusType | string
  className?: string
}

const statusConfig: Record<string, { label: string; classes: string }> = {
  // Estados de Documentos (novos)
  RASCUNHO: { label: 'Rascunho', classes: 'bg-[#f1f5f9] text-[#475569] border-[#e2e8f0]' },
  EMITIDA: { label: 'Emitida', classes: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]' },
  ACEITE: { label: 'Aceite', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  REJEITADA: { label: 'Rejeitada', classes: 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]' },
  PAGA: { label: 'Paga', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  PROCESSADA: { label: 'Processada', classes: 'bg-[#f3e8ff] text-[#7c3aed] border-[#c4b5fd]' },
  ANULADA: { label: 'Anulada', classes: 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]' },
  
  // Estados de Cotação (legado)
  PENDENTE: { label: 'Pendente', classes: 'bg-[#fef3c7] text-[#92400e] border-[#fcd34d]' },
  EM_NEGOCIACAO: { label: 'Em Negociação', classes: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]' },
  EXPIRADA: { label: 'Expirada', classes: 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]' },
  FATURADA: { label: 'Faturada', classes: 'bg-[#f3e8ff] text-[#7c3aed] border-[#c4b5fd]' },
  CONVERTIDA: { label: 'Convertida', classes: 'bg-[#f3e8ff] text-[#7c3aed] border-[#c4b5fd]' },
  VENCIDA: { label: 'Vencida', classes: 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]' },
  
  // Estados de Pagamento
  PAGO: { label: 'Pago', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  EM_PROCESSAMENTO: { label: 'Em Processamento', classes: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]' },
  PROCESSANDO: { label: 'Processando', classes: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]' },
  FALHADO: { label: 'Falhado', classes: 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]' },
  REEMBOLSADO: { label: 'Reembolsado', classes: 'bg-[#fef3c7] text-[#92400e] border-[#fcd34d]' },
  CONCLUIDO: { label: 'Concluído', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  
  // Estados de Declaração IVA
  VALIDA: { label: 'Válida', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  INVALIDA: { label: 'Inválida', classes: 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]' },
  NAO_VALIDADA: { label: 'Não Validada', classes: 'bg-[#fef3c7] text-[#92400e] border-[#fcd34d]' },
  SUBMETIDA: { label: 'Submetida', classes: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]' },
  VALIDADA: { label: 'Validada', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  // REJEITADA já definida acima (Documentos)
  
  // Estados Genéricos
  ATIVO: { label: 'Ativo', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  INATIVO: { label: 'Inativo', classes: 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]' },
  SUCESSO: { label: 'Sucesso', classes: 'bg-[#d1fae5] text-[#065f46] border-[#6ee7b7]' },
  ERRO: { label: 'Erro', classes: 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]' },
  AVISO: { label: 'Aviso', classes: 'bg-[#fef3c7] text-[#92400e] border-[#fcd34d]' },
  INFO: { label: 'Info', classes: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]' },
}

export function FiscalBadge({ status, className }: FiscalBadgeProps) {
  const config = statusConfig[status] || { 
    label: status, 
    classes: 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]' 
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border',
        config.classes,
        className
      )}
    >
      {config.label}
    </span>
  )
}
