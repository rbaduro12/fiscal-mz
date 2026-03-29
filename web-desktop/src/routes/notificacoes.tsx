import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useNotificacoes, useNotificacoesWebSocket, TipoNotificacao } from '@/hooks/use-notificacoes'
import { Bell, Check, CheckCheck, ExternalLink, Package, FileText, CreditCard, AlertTriangle, Info, Calendar } from 'lucide-react'
import { api } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'

export const Route = createFileRoute('/notificacoes')({
  component: NotificacoesPage,
})

const iconesPorTipo: Record<TipoNotificacao, React.ReactNode> = {
  COTACAO_RECEBIDA: <FileText className="w-6 h-6 text-blue-600" />,
  COTACAO_ACEITE: <Check className="w-6 h-6 text-emerald-600" />,
  COTACAO_REJEITADA: <AlertTriangle className="w-6 h-6 text-rose-600" />,
  PROFORMA_EMITIDA: <FileText className="w-6 h-6 text-indigo-600" />,
  PAGAMENTO_CONFIRMADO: <CreditCard className="w-6 h-6 text-emerald-600" />,
  FACTURA_EMITIDA: <FileText className="w-6 h-6 text-amber-600" />,
  STOCK_BAIXO: <Package className="w-6 h-6 text-amber-600" />,
  DOCUMENTO_VENCIDO: <AlertTriangle className="w-6 h-6 text-rose-600" />,
  SISTEMA: <Info className="w-6 h-6 text-blue-600" />,
}

const coresCardsPorTipo: Record<TipoNotificacao, string> = {
  COTACAO_RECEBIDA: 'from-blue-50 to-white border-blue-100',
  COTACAO_ACEITE: 'from-emerald-50 to-white border-emerald-100',
  COTACAO_REJEITADA: 'from-rose-50 to-white border-rose-100',
  PROFORMA_EMITIDA: 'from-indigo-50 to-white border-indigo-100',
  PAGAMENTO_CONFIRMADO: 'from-emerald-50 to-white border-emerald-100',
  FACTURA_EMITIDA: 'from-amber-50 to-white border-amber-100',
  STOCK_BAIXO: 'from-amber-50 to-white border-amber-100',
  DOCUMENTO_VENCIDO: 'from-rose-50 to-white border-rose-100',
  SISTEMA: 'from-blue-50 to-white border-blue-100',
}

function NotificacoesPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { connected, marcarComoLida, marcarTodasComoLidas } = useNotificacoesWebSocket()
  
  // Tabs: 'Todas' | 'NaoLidas'
  const [abaAtiva, setAbaAtiva] = useState<'TODAS' | 'NAO_LIDAS'>('TODAS')
  
  // Buscar 200 para a página do histórico
  const { data: notificacoes = [], isLoading } = useNotificacoes({ 
    limite: 200, 
    apenasNaoLidas: abaAtiva === 'NAO_LIDAS' 
  })
  
  const handleMarcarComoLida = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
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
    handleMarcarComoLida(id)
    navigate({ to: url })
  }

  const formatarDataLocal = (dataStr: string) => {
    const d = new Date(dataStr)
    return d.toLocaleString('pt-MZ', {
      day: '2-digit', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen">
      {/* Header Premium */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
            <Bell className="w-8 h-8 text-blue-600" />
            Centro de Notificações
          </h1>
          <p className="text-slate-500 mt-2 text-sm font-medium flex items-center gap-2">
            Acompanhe em tempo real todas as suas transações B2B.
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${connected ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
              <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              {connected ? 'Conectado' : 'Desconectado'}
            </span>
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleMarcarTodasComoLidas}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 hover:border-blue-300 transition-all focus:ring-4 focus:ring-blue-100"
          >
            <CheckCheck size={16} className="text-blue-600" />
            Marcar todas como lidas
          </button>
        </div>
      </div>

      {/* Controladores de Abas */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setAbaAtiva('TODAS')}
          className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
            abaAtiva === 'TODAS' 
              ? 'bg-slate-800 text-white shadow-md shadow-slate-300' 
              : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-700'
          }`}
        >
          Todas as Notificações
        </button>
        <button
          onClick={() => setAbaAtiva('NAO_LIDAS')}
          className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
            abaAtiva === 'NAO_LIDAS' 
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
              : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-700'
          }`}
        >
          Não Lidas
        </button>
      </div>

      {/* Grid de Notificacoes */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            <p className="text-slate-500 font-medium animate-pulse">A carregar o histórico...</p>
          </div>
        ) : notificacoes.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-16 text-center">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
              <Bell className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">Sem Notificações</h3>
            <p className="text-slate-500 max-w-sm mx-auto">
              {abaAtiva === 'NAO_LIDAS' 
                ? 'Neste momento, está em dia com todas as suas comunicações.'
                : 'Não há qualquer registo de notificações no sistema até ao momento.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {notificacoes.map((notificacao) => (
              <div 
                key={notificacao.id}
                onClick={() => notificacao.acaoUrl ? handleNavegarParaAcao(notificacao.acaoUrl, notificacao.id) : handleMarcarComoLida(notificacao.id)}
                className={`group relative flex md:flex-row flex-col gap-5 p-5 bg-gradient-to-br rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden ${coresCardsPorTipo[notificacao.tipo]} ${!notificacao.lida ? 'shadow-md shadow-slate-200/50 scale-[1.01] z-10' : 'opacity-80 hover:opacity-100 hover:shadow-sm'}`}
              >
                {/* Indicador de NaoLida (risca e bolinha) */}
                {!notificacao.lida && (
                  <>
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500" />
                    <div className="absolute right-4 top-4 w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                  </>
                )}

                <div className="flex-shrink-0 w-14 h-14 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm border border-slate-100">
                  {iconesPorTipo[notificacao.tipo]}
                </div>

                <div className="flex-1 min-w-0 pr-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <h3 className={`text-lg tracking-tight ${!notificacao.lida ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                      {notificacao.titulo}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 bg-white/60 px-2.5 py-1 rounded-md">
                      <Calendar size={12} />
                      {formatarDataLocal(notificacao.createdAt)}
                    </div>
                  </div>

                  <p className={`mb-3 ${!notificacao.lida ? 'text-slate-700 font-medium' : 'text-slate-600'} leading-relaxed max-w-4xl`}>
                    {notificacao.mensagem}
                  </p>

                  <div className="flex items-center gap-4">
                    {notificacao.acaoUrl && (
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 group-hover:text-blue-800 transition-colors">
                        {notificacao.acaoTexto || 'Ver Documento Associado'}
                        <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                      </span>
                    )}
                    
                    {!notificacao.lida && !notificacao.acaoUrl && (
                      <button
                        onClick={(e) => handleMarcarComoLida(notificacao.id, e)}
                        className="text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
                      >
                        <Check size={14} /> Ler e arquivar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
