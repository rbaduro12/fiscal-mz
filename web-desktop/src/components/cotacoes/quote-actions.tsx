import { CheckCircle, XCircle, FileText, CreditCard, Loader2, Send, Printer, Download, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import type { Cotacao } from '@/services/cotacoes.service'

interface QuoteActionsProps {
  cotacao: Cotacao
  isComprador: boolean
  onResponderComPrecos?: () => Promise<void>
  onAceitar: () => Promise<void>
  onRejeitar: (motivo: string) => Promise<void>
  onGerarProforma: () => Promise<void>
  onIniciarPagamento: (metodo: 'MPESA' | 'CASH' | 'ESCROW') => Promise<void>
  isLoading?: boolean
}

export function QuoteActions({
  cotacao,
  isComprador,
  onResponderComPrecos,
  onAceitar,
  onRejeitar,
  onGerarProforma,
  onIniciarPagamento,
  isLoading,
}: QuoteActionsProps) {
  const [showRejeitarModal, setShowRejeitarModal] = useState(false)
  const [motivoRejeicao, setMotivoRejeicao] = useState('')
  const [showPagamentoModal, setShowPagamentoModal] = useState(false)

  const handleRejeitar = async () => {
    await onRejeitar(motivoRejeicao)
    setShowRejeitarModal(false)
    setMotivoRejeicao('')
  }

  // Lógica tripartida baseada no Estado e quem visualiza (Comprador vs Vendedor)
  const status = cotacao.status
  let actionContent = null

  if (status === 'SOLICITADA') {
    if (isComprador) {
       actionContent = (
         <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
            <h4 className="text-[13px] font-bold text-amber-800 uppercase tracking-widest mb-1.5 flex items-center gap-2"><Loader2 className="animate-spin w-4 h-4"/> Aguardando Loja</h4>
            <p className="text-xs font-semibold text-amber-700/80">O fornecedor está a avaliar o seu pedido de cotação.</p>
         </div>
       )
    } else {
       actionContent = (
         <button
            onClick={onResponderComPrecos}
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 disabled:opacity-50 text-white rounded-xl font-bold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 text-[13px] tracking-wider uppercase"
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            Responder com Preços
          </button>
       )
    }
  }

  else if (status === 'ENVIADA') {
     if (isComprador) {
        actionContent = (
          <div className="space-y-3">
             <button
               onClick={onAceitar}
               disabled={isLoading}
               className="w-full py-3.5 px-4 bg-emerald-500 hover:bg-emerald-600 shadow-md shadow-emerald-500/20 disabled:opacity-50 text-white rounded-xl font-bold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 text-[13px] tracking-wider uppercase"
             >
               {isLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} strokeWidth={2.5} />}
               Aprovar & Pedir Pró-forma
             </button>
             <button
               onClick={() => setShowRejeitarModal(true)}
               disabled={isLoading}
               className="w-full py-3 px-4 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-600 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 text-[12px] uppercase tracking-widest h-12"
             >
               <XCircle size={16} /> Rejeitar Valores
             </button>
          </div>
        )
     } else {
        actionContent = (
         <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <h4 className="text-[13px] font-bold text-blue-800 uppercase tracking-widest mb-1.5 flex items-center gap-2"><Loader2 className="animate-spin w-4 h-4"/> Aguardando Cliente</h4>
            <p className="text-xs font-semibold text-blue-600/80">Cotação enviada. A aguardar aprovação formal do cliente.</p>
         </div>
       )
     }
  }

  else if (status === 'ACEITE') {
     if (isComprador) {
        actionContent = (
         <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
            <h4 className="text-[13px] font-bold text-emerald-800 uppercase tracking-widest mb-1.5 flex items-center gap-2"><CheckCircle className="w-4 h-4" strokeWidth={3}/> Adjudicada</h4>
            <p className="text-xs font-semibold text-emerald-700/80">O fornecedor está a preparar a fatura Pró-forma do sistema.</p>
         </div>
       )
     } else {
        actionContent = (
         <div className="space-y-3">
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200 mb-4 shadow-sm">
               <h4 className="text-[13px] font-bold text-emerald-800 uppercase tracking-widest mb-1.5 flex items-center gap-2"><CheckCircle className="w-4 h-4" strokeWidth={3}/> Cliente Aceitou</h4>
               <p className="text-xs font-bold text-emerald-700/80">Gere a próforma para autorizar o pagamento à sua entidade.</p>
            </div>
            <button
               onClick={onGerarProforma}
               disabled={isLoading}
               className="w-full py-3.5 px-4 bg-slate-800 hover:bg-slate-900 shadow-md shadow-slate-900/20 disabled:opacity-50 text-white rounded-xl font-bold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 text-[13px] tracking-wider uppercase"
             >
               {isLoading ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
               Emitir Fatura Pró-forma
             </button>
         </div>
       )
     }
  }

  else if (status === 'CONVERTIDA') {
     if (isComprador) {
        actionContent = (
          <button
             onClick={() => setShowPagamentoModal(true)}
             disabled={isLoading}
             className="w-full py-4 px-4 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 focus:ring-4 focus:ring-blue-100 shadow-xl shadow-blue-500/30 disabled:opacity-50 text-white rounded-2xl font-black transition-all hover:-translate-y-1 flex items-center justify-center gap-2 text-sm tracking-widest uppercase overflow-hidden relative group"
           >
             <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
             <CreditCard size={18} className="relative z-10" />
             <span className="relative z-10">EFETUAR PAGAMENTO</span>
             <ArrowRight size={18} className="relative z-10 opacity-50 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
           </button>
        )
     } else {
        actionContent = (
         <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center shadow-sm">
            <h4 className="text-[15px] font-black text-slate-800 uppercase tracking-widest mb-1.5">Documento Fiscalizado</h4>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Fatura nº {cotacao.proformaId?.split('-')[0]} Emitida</p>
         </div>
       )
     }
  }

  return (
    <div className="space-y-4">
      {actionContent}

      {/* Ações Secundárias Print/Download (Sempre Vísiveis) */}
      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2">
        <button className="py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm">
          <Printer size={16} /> Imprimir
        </button>
        <button className="py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm">
          <Download size={16} /> Extrair PDF
        </button>
      </div>

      {/* Modal Rejeição */}
      {showRejeitarModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-rose-100">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-5 border border-rose-100">
               <XCircle size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2 tracking-tight">Recusar Oferta</h3>
            <p className="text-[13px] font-medium text-slate-500 mb-6">
              Informe o fornecedor do motivo para que ele possa rever as condições comerciais.
            </p>
            <textarea
              value={motivoRejeicao}
              onChange={(e) => setMotivoRejeicao(e.target.value)}
              placeholder="Ex: O preço do artigo X está acima do combinado..."
              rows={4}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 hover:border-blue-300 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:bg-white resize-none mb-6 text-sm font-medium transition-colors"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowRejeitarModal(false)}
                className="flex-1 py-3 px-4 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-bold uppercase tracking-wider text-[11px] transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleRejeitar}
                disabled={isLoading}
                className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-500/20 disabled:opacity-50 text-white rounded-xl font-bold uppercase tracking-wider text-[11px] transition-colors flex justify-center items-center gap-2"
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Pagamento M-Pesa / Integrações B2B */}
      {showPagamentoModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 md:p-8 text-white relative">
               <h3 className="text-2xl font-black mb-1">Terminal de Pagamento</h3>
               <p className="text-slate-400 text-sm font-medium">Liquidação Imediata da Referência {cotacao.proformaId?.split('-')[0]}</p>
            </div>
            <div className="p-6 md:p-8 space-y-4">
              <button
                onClick={() => { onIniciarPagamento('ESCROW'); setShowPagamentoModal(false); }}
                className="w-full relative overflow-hidden group border-2 border-emerald-100 hover:border-emerald-500 bg-emerald-50 hover:bg-emerald-500 rounded-2xl p-4 text-left transition-all"
              >
                 <div className="flex items-center gap-4 relative z-10">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100 group-hover:scale-110 transition-transform">
                       <CreditCard size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 group-hover:text-white uppercase tracking-widest text-sm mb-0.5 transition-colors">Digital Escrow (Seguro)</p>
                      <p className="text-[11px] font-semibold text-emerald-600 group-hover:text-emerald-100 uppercase tracking-wider transition-colors">Liberta na Entrega • Sem Taxas B2B</p>
                    </div>
                 </div>
              </button>

              <button
                onClick={() => { onIniciarPagamento('MPESA'); setShowPagamentoModal(false); }}
                className="w-full relative overflow-hidden group border-2 border-red-100 hover:border-red-600 bg-red-50 hover:bg-red-600 rounded-2xl p-4 text-left transition-all"
              >
                 <div className="flex items-center gap-4 relative z-10">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-red-600 shadow-sm border border-red-100 group-hover:scale-110 transition-transform">
                       <span className="font-black text-xl italic tracking-tighter">M</span>
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 group-hover:text-white uppercase tracking-widest text-sm mb-0.5 transition-colors">M-Pesa Business API</p>
                      <p className="text-[11px] font-semibold text-red-600 group-hover:text-red-100 uppercase tracking-wider transition-colors">Pagamento Instantâneo via Telemóvel</p>
                    </div>
                 </div>
              </button>

              <button
                onClick={() => setShowPagamentoModal(false)}
                className="w-full mt-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors"
              >
                Voltar à Fatura
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
