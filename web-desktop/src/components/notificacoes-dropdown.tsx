import { useState, useRef, useEffect } from 'react'
import { Bell, Check, CheckCheck, ExternalLink, Package, FileText, CreditCard, AlertTriangle, Info } from 'lucide-react'
import { useNotificacoesWebSocket, useNotificacoes, TipoNotificacao } from '@/hooks/use-notificacoes'
import { api } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'

const iconesPorTipo: Record<TipoNotificacao, React.ReactNode> = {
  COTACAO_RECEBIDA: <FileText className="w-5 h-5 text-blue-600" />,
  COTACAO_ACEITE: <Check className="w-5 h-5 text-emerald-600" />,
  COTACAO_REJEITADA: <AlertTriangle className="w-5 h-5 text-rose-600" />,
  PROFORMA_EMITIDA: <FileText className="w-5 h-5 text-indigo-600" />,
  PAGAMENTO_CONFIRMADO: <CreditCard className="w-5 h-5 text-emerald-600" />,
  FACTURA_EMITIDA: <FileText className="w-5 h-5 text-amber-600" />,
  STOCK_BAIXO: <Package className="w-5 h-5 text-amber-600" />,
  DOCUMENTO_VENCIDO: <AlertTriangle className="w-5 h-5 text-rose-600" />,
  SISTEMA: <Info className="w-5 h-5 text-blue-600" />,
}

const coresPorTipo: Record<TipoNotificacao, string> = {
  COTACAO_RECEBIDA: 'bg-blue-50 border-blue-200',
  COTACAO_ACEITE: 'bg-emerald-50 border-emerald-200',
  COTACAO_REJEITADA: 'bg-rose-50 border-rose-200',
  PROFORMA_EMITIDA: 'bg-indigo-50 border-indigo-200',
  PAGAMENTO_CONFIRMADO: 'bg-emerald-50 border-emerald-200',
  FACTURA_EMITIDA: 'bg-amber-50 border-amber-200',
  STOCK_BAIXO: 'bg-amber-50 border-amber-200',
  DOCUMENTO_VENCIDO: 'bg-rose-50 border-rose-200',
  SISTEMA: 'bg-blue-50 border-blue-200',
}

export function NotificacoesDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  
  const { 
    connected, 
    contador, 
    notificacoesNaoLidas,
    marcarComoLida,
    marcarTodasComoLidas 
  } = useNotificacoesWebSocket()
  
  const { data: todasNotificacoes } = useNotificacoes({ limite: 15 })
  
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
  
  const handleMarcarComoLida = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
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
  
  const handleNavegarParaAcao = (url: string, id: string) => {
    handleMarcarComoLida(id);
    setIsOpen(false);
    navigate({ to: url });
  }

  const formatarData = (data: string) => {
    const date = new Date(data)
    const agora = new Date()
    const diff = agora.getTime() - date.getTime()
    
    const minutos = Math.floor(diff / 60000)
    const horas = Math.floor(diff / 3600000)
    const dias = Math.floor(diff / 86400000)
    
    if (minutos < 1) return 'Agora'
    if (minutos < 60) return `${minutos}m`
    if (horas < 24) return `${horas}h`
    if (dias < 7) return `${dias}d`
    return date.toLocaleDateString('pt-MZ', { day: '2-digit', month: 'short' })
  }
  
  const notificacoes = isOpen ? (todasNotificacoes || notificacoesNaoLidas) : []
  
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 transition-all duration-300 rounded-xl hover:bg-slate-100 ${isOpen ? 'bg-slate-100 text-slate-900 shadow-inner' : 'text-slate-500 hover:text-slate-800'}`}
        aria-label="Abrir notificações"
      >
        <Bell size={22} className={contador > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""} />
        
        {contador > 0 && (
          <span className="absolute -top-1 -right-1.5 min-w-[20px] h-5 px-1 bg-rose-500 border-2 border-white text-white text-[10px] font-bold rounded-full flex items-center justify-center transform scale-100 transition-transform">
            {contador > 9 ? '9+' : contador}
          </span>
        )}
        
        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white transition-colors duration-500 ${
          connected ? 'bg-emerald-500' : 'bg-rose-500'
        }`} />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 top-full mt-3 w-96 max-w-[calc(100vw-2rem)] bg-white/80 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-white/40 z-50 overflow-hidden ring-1 ring-slate-900/5 origin-top-right transform transition-all">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100/50 bg-white/50">
            <div>
              <h3 className="text-base font-bold text-slate-800 tracking-tight">Notificações</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`} />
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  {connected ? 'Ao Vivo' : 'Desconectado'}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              {contador > 0 && (
                <button
                  onClick={handleMarcarTodasComoLidas}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50/50 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <CheckCheck size={14} /> Lidas
                </button>
              )}
            </div>
          </div>
          
          <div className="max-h-[60vh] overflow-y-auto no-scrollbar scroll-smooth bg-slate-50/30">
            {notificacoes.length === 0 ? (
              <div className="py-16 text-center select-none">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8 text-slate-300" />
                </div>
                <h4 className="text-slate-800 font-medium mb-1">Tudo limpo!</h4>
                <p className="text-sm text-slate-500">Não há novas notificações no seu radar.</p>
              </div>
            ) : (
              <div className="flex flex-col">
                {notificacoes.map((notificacao) => (
                  <div
                    key={notificacao.id}
                    className={`group relative flex gap-4 p-4 border-b border-slate-100/50 transition-all duration-200 cursor-pointer ${
                      !notificacao.lida 
                        ? 'bg-white hover:bg-slate-50' 
                        : 'bg-slate-50/50 hover:bg-slate-50 opacity-80'
                    }`}
                    onClick={() => notificacao.acaoUrl ? handleNavegarParaAcao(notificacao.acaoUrl, notificacao.id) : handleMarcarComoLida(notificacao.id)}
                  >
                    {!notificacao.lida && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full" />
                    )}
                    
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border shadow-sm ${coresPorTipo[notificacao.tipo]}`}>
                      {iconesPorTipo[notificacao.tipo]}
                    </div>
                    
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <h4 className={`text-sm truncate pr-4 ${!notificacao.lida ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                          {notificacao.titulo}
                        </h4>
                        <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap mt-0.5">
                          {formatarData(notificacao.createdAt)}
                        </span>
                      </div>
                      
                      <p className={`text-xs leading-relaxed line-clamp-2 ${!notificacao.lida ? 'text-slate-600' : 'text-slate-500'}`}>
                        {notificacao.mensagem}
                      </p>
                      
                      {notificacao.acaoUrl && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-blue-600 group-hover:text-blue-700 transition-colors">
                          <span>{notificacao.acaoTexto || 'Ver Detalhes'}</span>
                          <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity -translate-x-1 group-hover:translate-x-0" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="px-5 py-3 border-t border-slate-100/50 bg-white/80">
            <Link
              to="/notificacoes"
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center justify-center py-2 text-sm font-semibold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              Ver todas as notificações no painel central
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
