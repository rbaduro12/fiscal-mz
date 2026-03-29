import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, Loader2, AlertTriangle, RefreshCw, Eye } from 'lucide-react'
import { useState } from 'react'
import { useQuoteWorkflow, useInitiatePayment } from '@/hooks/use-quote-workflow'
import { useAuth } from '@/contexts/auth-context'
import { useEntidade } from '@/hooks/use-entidades'
import { QuoteSummary, QuoteActions } from '@/components/cotacoes'
import { api } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'

export const Route = createFileRoute('/quotes/$quoteId')({
  component: QuoteDetailPage,
})

function QuoteDetailPage() {
  const { quoteId } = Route.useParams()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  const [isResponding, setIsResponding] = useState(false)

  const {
    quote: cotacao,
    isLoading,
    isError,
    error,
    acceptQuote,
    rejectQuote,
    generateProforma,
    isAccepting,
    isRejecting,
    isGeneratingProforma,
  } = useQuoteWorkflow(quoteId)

  // Identificar papéis (Role)
  const isComprador = cotacao?.clienteId === user?.empresa?.id

  const { data: cliente } = useEntidade(cotacao?.clienteId)
  const iniciarPagamento = useInitiatePayment()

  const handleResponderComPrecos = async () => {
    try {
      setIsResponding(true)
      // Call new endpoint to answer the pending quote
      await api.patch(`/cotacoes/${cotacao?.id}/responder`)
      await queryClient.invalidateQueries({ queryKey: ['quote', cotacao?.id] })
    } catch (error: any) {
      alert(error.message || 'Erro ao responder à cotação')
    } finally {
      setIsResponding(false)
    }
  }

  const handleAceitar = async () => {
    try {
      await acceptQuote()
    } catch (error: any) {
      alert(error.message || 'Erro ao aprovar a cotação formamente')
    }
  }

  const handleGerarProforma = async () => {
    try {
      await generateProforma()
    } catch (error: any) {
      alert(error.message || 'Erro ao emitir documento fiscal final')
    }
  }

  const handleIniciarPagamento = async (metodo: 'MPESA' | 'CASH' | 'ESCROW') => {
    if (!cotacao?.proformaId) return
    try {
      await iniciarPagamento.mutateAsync({
        proformaId: cotacao.proformaId,
        method: metodo,
      })
    } catch (error: any) {
      alert(error.message || 'Erro na gateway de pagamentos')
    }
  }

  const handleRejeitar = async (motivo: string) => {
    try {
      await rejectQuote(motivo)
    } catch (error: any) {
      alert(error.message || 'Erro ao rejeitar condições comerciais')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[11px]">Gerando Matriz Documental...</p>
        </div>
      </div>
    )
  }

  if (isError || !cotacao) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center bg-white p-12 rounded-3xl border border-rose-100 shadow-xl">
          <AlertTriangle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Erro de Leitura Documental</h2>
          <p className="text-slate-500 mb-6 text-sm">{(error as Error)?.message || 'A referência solicitada não foi encontrada ou não tem permissões.'}</p>
          <Link
            to="/quotes"
            className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors font-bold uppercase tracking-wider text-[11px]"
          >
            Voltar ao Cofre
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto flex flex-col items-center">
      
      {/* Dynamic Action Sticky Banner */}
      <div className="w-full bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-sm rounded-2xl p-4 mb-6 flex justify-between items-center sticky top-[80px] z-20">
        <div className="flex items-center gap-4">
          <Link
            to="/quotes"
            className="w-10 h-10 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-xl flex items-center justify-center transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="hidden sm:block">
            <h2 className="font-bold text-slate-800 tracking-tight flex items-center gap-2">
              Modo Visualização <span className="bg-slate-800 text-white px-2 py-0.5 rounded text-[10px] uppercase tracking-widest leading-none">A4 Strict</span>
            </h2>
            <p className="text-xs font-medium text-slate-500">Documento B2B protegido por encriptação SHA-256</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl font-bold transition-colors uppercase tracking-widest text-[11px]"
          >
            <RefreshCw size={14} />
            Recarregar Sincronismo
          </button>
        </div>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative max-w-[1200px]">
        {/* Paper Document Layout (Left 8 columns) */}
        <div className="lg:col-span-8 w-full flex justify-center">
          <QuoteSummary cotacao={cotacao} cliente={cliente} />
        </div>

        {/* Dynamic Actions Dashboard (Right 4 columns) */}
        <div className="lg:col-span-4 w-full sticky top-[180px]">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-slate-100 to-white px-6 py-5 border-b border-slate-200 flex items-center gap-3">
               <Eye className="text-blue-600" size={20} />
               <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Painel de Ações</h3>
            </div>
            <div className="p-6">
              <QuoteActions
                cotacao={cotacao}
                isComprador={isComprador}
                onResponderComPrecos={handleResponderComPrecos}
                onAceitar={handleAceitar}
                onRejeitar={handleRejeitar}
                onGerarProforma={handleGerarProforma}
                onIniciarPagamento={handleIniciarPagamento}
                isLoading={isAccepting || isRejecting || isGeneratingProforma || iniciarPagamento.isPending || isResponding}
              />
            </div>
          </div>
          
          {/* Metadata Tech details */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-xl p-6 text-slate-300">
             <h4 className="text-[11px] font-black tracking-widest uppercase text-slate-400 mb-4 border-b border-slate-700 pb-2">Informação de Sessão TSL</h4>
             <div className="space-y-3 font-mono text-xs">
               <div className="flex justify-between"><span>View Context:</span><span className="text-white">{isComprador ? 'COMPRADOR' : 'FORNECEDOR'}</span></div>
               <div className="flex justify-between"><span>Hash Origin:</span><span className="text-emerald-400 truncate max-w-[150px]">{cotacao.id}</span></div>
               <div className="flex justify-between"><span>Blockchain AT:</span><span className="text-white">Pendente Autorização</span></div>
             </div>
          </div>
        </div>
      </div>
      
      {/* Espaço Extra */}
      <div className="h-24"></div>
    </div>
  )
}
