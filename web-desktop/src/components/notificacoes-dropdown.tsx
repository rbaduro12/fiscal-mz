import { useState, useRef, useEffect } from 'react'
import { Bell, Check, CheckCheck, ExternalLink, Package, FileText, CreditCard, AlertTriangle, Info } from 'lucide-react'
import { useNotificacoesWebSocket, useNotificacoes, TipoNotificacao } from '@/hooks/use-notificacoes'
import { api } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'

const iconesPorTipo: Record<TipoNotificacao, React.ReactNode> = {
  COTACAO_RECEBIDA: <FileText className="w-5 h-5 text-[#1e40af]" />,
  COTACAO_ACEITE: <Check className="w-5 h-5 text-[#065f46]" />,
  COTACAO_REJEITADA: <AlertTriangle className="w-5 h-5 text-[#991b1b]" />,
  PROFORMA_EMITIDA: <FileText className="w-5 h-5 text-[#1e40af]" />,
  PAGAMENTO_CONFIRMADO: <CreditCard className="w-5 h-5 text-[#065f46]" />,
  FACTURA_EMITIDA: <FileText className="w-5 h-5 text-[#92400e]" />,
  STOCK_BAIXO: <Package className="w-5 h-5 text-[#92400e]" />,
  DOCUMENTO_VENCIDO: <AlertTriangle className="w-5 h-5 text-[#991b1b]" />,
  SISTEMA: <Info className="w-5 h-5 text-[#1e40af]" />,
}

const coresPorTipo: Record<TipoNotificacao, string> = {
  COTACAO_RECEBIDA: 'bg-[#dbeafe] border-[#93c5fd]',
  COTACAO_ACEITE: 'bg-[#d1fae5] border-[#6ee7b7]',
  COTACAO_REJEITADA: 'bg-[#fee2e2] border-[#fca5a5]',
  PROFORMA_EMITIDA: 'bg-[#dbeafe] border-[#93c5fd]',
  PAGAMENTO_CONFIRMADO: 'bg-[#d1fae5] border-[#6ee7b7]',
  FACTURA_EMITIDA: 'bg-[#fef3c7] border-[#fcd34d]',
  STOCK_BAIXO: 'bg-[#fef3c7] border-[#fcd34d]',
  DOCUMENTO_VENCIDO: 'bg-[#fee2e2] border-[#fca5a5]',
  SISTEMA: 'bg-[#dbeafe] border-[#93c5fd]',
}

export function NotificacoesDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()
  
  const { 
    connected, 
    contador, 
    notificacoesNaoLidas,
    marcarComoLida,
    marcarTodasComoLidas 
  } = useNotificacoesWebSocket()
  
  const { data: todasNotificacoes } = useNotificacoes({ limite: 20 })
  
  // Fechar ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const handleMarcarComoLida = async (id: string) => {
    try {
      await api.post(`/notificacoes/${id}/lida`)
      marcarComoLida(id)
      queryClient.invalidateQueries({ queryKey: ['notificacoes'] })
    } catch (error) {
      console.error('Erro ao marcar como lida:', error)
    }
  }
  
  const handleMarcarTodasComoLidas = async () => {
    try {
      await api.post('/notificacoes/marcar-todas-lidas')
      marcarTodasComoLidas()
      queryClient.invalidateQueries({ queryKey: ['notificacoes'] })
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error)
    }
  }
  
  const formatarData = (data: string) => {
    const date = new Date(data)
    const agora = new Date()
    const diff = agora.getTime() - date.getTime()
    
    const minutos = Math.floor(diff / 60000)
    const horas = Math.floor(diff / 3600000)
    const dias = Math.floor(diff / 86400000)
    
    if (minutos < 1) return 'Agora'
    if (minutos < 60) return `${minutos}min atrás`
    if (horas < 24) return `${horas}h atrás`
    if (dias < 7) return `${dias}d atrás`
    return date.toLocaleDateString('pt-MZ')
  }
  
  const notificacoes = isOpen ? (todasNotificacoes || notificacoesNaoLidas) : []
  
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-[#64748b] hover:text-[#0f172a] transition-colors rounded-lg hover:bg-[#f1f5f9]"
      >
        <Bell size={20} />
        
        {/* Badge de contador */}
        {contador > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#991b1b] text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
            {contador > 9 ? '9+' : contador}
          </span>
        )}
        
        {/* Indicador de conexão */}
        <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ${
          connected ? 'bg-[#065f46]' : 'bg-[#991b1b]'
        }`} />
      </button>
      
      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-sm border border-[#e2e8f0] z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#e2e8f0] bg-[#f8fafc]">
            <div>
              <h3 className="font-bold text-[#0f172a]">Notificações</h3>
              <p className="text-xs text-[#64748b]">
                {connected ? '🟢 Em tempo real' : '🔴 Desconectado'}
              </p>
            </div>
            {contador > 0 && (
              <button
                onClick={handleMarcarTodasComoLidas}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-[#1e3a5f] hover:bg-[#1e3a5f]/10 rounded-lg transition-colors"
              >
                <CheckCheck size={16} />
                Marcar todas
              </button>
            )}
          </div>
          
          {/* Lista */}
          <div className="max-h-96 overflow-y-auto">
            {notificacoes.length === 0 ? (
              <div className="py-12 text-center">
                <Bell className="w-12 h-12 text-[#64748b] mx-auto mb-3" />
                <p className="text-[#64748b]">Sem notificações</p>
              </div>
            ) : (
              notificacoes.map((notificacao) => (
                <div
                  key={notificacao.id}
                  className={`flex gap-3 p-4 border-b border-[#e2e8f0] hover:bg-[#f8fafc] transition-colors ${
                    !notificacao.lida ? 'bg-[#f8fafc]' : ''
                  } ${coresPorTipo[notificacao.tipo]}`}
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center">
                    {iconesPorTipo[notificacao.tipo]}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`font-medium text-[#0f172a] text-sm ${
                        !notificacao.lida ? 'font-bold' : ''
                      }`}>
                        {notificacao.titulo}
                      </h4>
                      <span className="text-xs text-[#64748b] whitespace-nowrap">
                        {formatarData(notificacao.createdAt)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-[#64748b] mt-1 line-clamp-2">
                      {notificacao.mensagem}
                    </p>
                    
                    <div className="flex items-center gap-2 mt-2">
                      {notificacao.acaoUrl && (
                        <a
                          href={notificacao.acaoUrl}
                          className="inline-flex items-center gap-1 text-xs text-[#1e3a5f] hover:underline"
                          onClick={() => handleMarcarComoLida(notificacao.id)}
                        >
                          {notificacao.acaoTexto || 'Ver'}
                          <ExternalLink size={12} />
                        </a>
                      )}
                      
                      {!notificacao.lida && (
                        <button
                          onClick={() => handleMarcarComoLida(notificacao.id)}
                          className="inline-flex items-center gap-1 text-xs text-[#64748b] hover:text-[#0f172a]"
                        >
                          <Check size={12} />
                          Marcar como lida
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {!notificacao.lida && (
                    <div className="flex-shrink-0 w-2 h-2 bg-[#1e3a5f] rounded-full mt-2" />
                  )}
                </div>
              ))
            )}
          </div>
          
          {/* Footer */}
          <div className="px-4 py-2 border-t border-[#e2e8f0] bg-[#f8fafc] text-center">
            <button
              onClick={() => setIsOpen(false)}
              className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
