import { createFileRoute } from '@tanstack/react-router'
import { 
  CreditCard, CheckCircle, Clock, AlertCircle, Download, 
  ArrowRight, Smartphone, Banknote, Shield,
  ChevronRight, Eye, X, Loader2, BarChart2, TrendingUp, Lock
} from 'lucide-react'
import { useState } from 'react'
import { useProformasToPay, usePaymentHistory, usePayment } from '@/hooks/use-payment'

export const Route = createFileRoute('/my-payments')({
  component: MyPaymentsPage,
})

function MyPaymentsPage() {
  const [selectedPayment, setSelectedPayment] = useState<any | null>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState<'MPESA' | 'CASH' | null>(null)
  const [paymentStep, setPaymentStep] = useState<'method' | 'confirm' | 'processing' | 'success'>('method')
  const [mpesaPhone, setMpesaPhone] = useState('')

  // Hooks Reais do Banco de Dados
  const { data: proformasToPay, isLoading: isLoadingPendentes } = useProformasToPay()
  const { data: historicoPagamentos, isLoading: isLoadingHistorico } = usePaymentHistory(1, 50)
  const paymentHook = usePayment()

  const pendingPayments = proformasToPay?.data || []
  const completedPayments = historicoPagamentos?.data?.items || []
  const totalPending = pendingPayments.reduce((sum: number, p: any) => sum + p.totalPagar, 0)
  const totalPaid = completedPayments.reduce((sum: number, p: any) => sum + p.valor, 0)

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { bg: string; text: string; label: string; icon: any }> = {
      'CONCLUIDO': { bg: 'bg-[#10b981]/10', text: 'text-[#065f46]', label: 'Confirmado', icon: CheckCircle },
      'PENDENTE': { bg: 'bg-[#f59e0b]/10', text: 'text-[#92400e]', label: 'Pendente', icon: Clock },
      'FALHADO': { bg: 'bg-red-100', text: 'text-red-600', label: 'Falhado', icon: AlertCircle }
    }
    return configs[status] || configs['PENDENTE']
  }

  const handlePayment = (proforma: any) => {
    setSelectedPayment(proforma)
    setShowPaymentModal(true)
    setPaymentStep('method')
    setSelectedMethod(null)
  }

  const processPayment = async () => {
    setPaymentStep('processing')
    try {
      await paymentHook.initiatePayment({
        proformaId: selectedPayment.id,
        method: selectedMethod as 'MPESA' | 'CASH',
        telefone: selectedMethod === 'MPESA' ? mpesaPhone : undefined
      })
      setPaymentStep('success')
    } catch (e: any) {
      alert('Erro ao pagar: ' + e.message)
      setPaymentStep('method')
    }
  }

  if (isLoadingPendentes || isLoadingHistorico) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-bold tracking-widest uppercase text-xs">Sincronizando Carteira B2B...</p>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Fintech Header */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-black rounded-3xl p-8 md:p-12 overflow-hidden shadow-2xl flex flex-col md:flex-row justify-between items-center gap-8 border border-slate-700">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/20 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md text-white rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-white/10">
            <Lock className="w-3 h-3" /> Tesouraria Segura Ponto-a-Ponto
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">Central Financeira.</h1>
          <p className="text-slate-400 font-medium text-sm md:text-base leading-relaxed max-w-md">
            Visão consolidada do fluxo de caixa B2B. Consulte contas a pagar e histórico de liquidações via M-Pesa e Transferências.
          </p>
        </div>

        {/* Action Widgets */}
        <div className="relative z-10 grid grid-cols-2 gap-4 w-full md:w-auto">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors">
            <div className="text-rose-400 mb-2"><TrendingUp className="w-6 h-6" /></div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Passivo Corrente</p>
            <p className="text-xl font-mono font-black text-white">MZN {totalPending.toLocaleString('pt-MZ')}</p>
          </div>
          <div className="bg-emerald-500/10 backdrop-blur-xl border border-emerald-500/20 rounded-2xl p-5 hover:bg-emerald-500/20 transition-colors">
            <div className="text-emerald-400 mb-2"><CheckCircle className="w-6 h-6" /></div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Volume Pago</p>
            <p className="text-xl font-mono font-black text-white">MZN {totalPaid.toLocaleString('pt-MZ')}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        
        {/* Lado Esquerdo - Pagamentos Pendentes (Proformas a Pagar) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
             <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
               <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600"><AlertCircle size={20}/></div>
               <div>
                 <h2 className="font-black text-slate-800 uppercase tracking-widest text-xs">Exigibilidades</h2>
                 <p className="text-slate-500 text-xs font-medium">{pendingPayments.length} Faturas Pró-forma da rede B2B</p>
               </div>
             </div>

             <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
               {pendingPayments.map((p: any) => (
                 <div key={p.id} className="relative group p-4 rounded-2xl border-2 border-slate-100 hover:border-blue-200 bg-slate-50 hover:bg-white transition-all">
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">Ref: {p.numeroCompleto}</span>
                       <span className="text-xs font-bold text-slate-400">{new Date(p.createdAt).toLocaleDateString('pt-MZ')}</span>
                    </div>
                    <p className="font-bold text-slate-800 text-sm mb-3">{p.entidade?.nome || 'Fornecedor'}</p>
                    <div className="flex justify-between items-center mt-4">
                       <span className="font-mono font-black text-lg text-slate-900">MZN {(p.totalPagar || 0).toLocaleString('pt-MZ')}</span>
                       <button
                         onClick={() => handlePayment(p)}
                         className="opacity-0 group-hover:opacity-100 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all hover:-translate-y-0.5"
                       >
                         Pagar
                       </button>
                    </div>
                 </div>
               ))}
               
               {pendingPayments.length === 0 && (
                 <div className="text-center py-12">
                   <Shield className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                   <p className="text-slate-400 font-bold text-sm">Sem Pendências B2B</p>
                 </div>
               )}
             </div>
          </div>
        </div>

        {/* Lado Direito - Histórico Consolidado */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
               <div>
                  <h2 className="font-black text-slate-800 uppercase tracking-widest text-sm flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-blue-500"/>
                    Livro de Movimentos (Pagamentos Feitos)
                  </h2>
               </div>
               <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 font-bold uppercase tracking-wider text-[11px] transition-colors shadow-sm">
                 <Download size={14} /> Exportar Extrato CSV
               </button>
            </div>
            
            <div className="overflow-x-auto">
              {completedPayments.length === 0 ? (
                <div className="text-center py-20 bg-slate-50/50">
                   <Banknote className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                   <p className="text-slate-500 font-bold">Nenhuma transação concluída ainda.</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100 text-left">
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Hash Banco</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Documento Origem</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vias</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Valor Extrato</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Protocolo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedPayments.map((payment: any) => {
                      const statusConfig = getStatusConfig(payment.estado)
                      const StatusIcon = statusConfig.icon
                      
                      return (
                        <tr key={payment.id} className="border-b border-slate-50 hover:bg-blue-50/30 transition-colors">
                          <td className="py-4 px-6">
                            <span className="font-mono text-xs font-bold text-slate-500">{payment.id.split('-')[0]}***</span>
                            <p className="text-[10px] font-semibold text-slate-400 mt-1">{new Date(payment.createdAt).toLocaleDateString('pt-MZ')} {new Date(payment.createdAt).toLocaleTimeString('pt-MZ')}</p>
                          </td>
                          <td className="py-4 px-6">
                            <p className="font-bold text-sm text-slate-800">{payment.proforma?.numeroCompleto}</p>
                            <p className="text-[11px] font-medium text-slate-500 mt-0.5">{payment.proforma?.entidade?.nome}</p>
                          </td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                              {payment.metodo}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className="font-mono font-black text-[15px] text-slate-900">
                              MZN {payment.valor.toLocaleString('pt-MZ')}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-center">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${statusConfig.bg} ${statusConfig.text}`}>
                                <StatusIcon className="w-3.5 h-3.5" />
                                {statusConfig.label}
                              </span>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Gateway Modal (Refinado) */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200 transform transition-all">
            {/* Header */}
            <div className="bg-slate-900 p-8 text-white relative">
              <div className="absolute top-0 right-0 p-8 opacity-20"><CreditCard size={100} className="-rotate-12 translate-x-8 -translate-y-8" /></div>
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest mb-1">Gateway AT</h3>
                  <h4 className="text-2xl font-bold font-semibold">
                    {paymentStep === 'success' ? 'Recibo Processado' : 'Liquidação de Fatura'}
                  </h4>
                </div>
                {paymentStep !== 'success' && (
                  <button onClick={() => setShowPaymentModal(false)} className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              {paymentStep !== 'success' && (
                <div className="mt-8 relative z-10 flex items-end justify-between">
                  <div>
                    <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">A Pagar na Ref: {selectedPayment.numeroCompleto}</p>
                    <p className="text-4xl font-black font-mono tracking-tight">
                      MZN {(selectedPayment.totalPagar || 0).toLocaleString('pt-MZ')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-8">
              {paymentStep === 'method' && (
                <div className="space-y-4">
                  <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mb-6">Canal de Transação B2B</p>
                  
                  <button
                    onClick={() => setSelectedMethod('MPESA')}
                    className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all group ${
                      selectedMethod === 'MPESA' 
                        ? 'border-red-500 bg-red-50' 
                        : 'border-slate-100 hover:border-red-200'
                    }`}
                  >
                    <div className="w-14 h-14 bg-white shadow-sm border border-slate-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="font-black text-2xl italic tracking-tighter text-red-600">M</span>
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-black text-slate-800 uppercase tracking-widest text-sm mb-0.5">M-Pesa Business API</p>
                      <p className="text-xs font-semibold text-slate-400">Débito automático VodaCom</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedMethod('CASH')}
                    className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all group ${
                      selectedMethod === 'CASH' 
                        ? 'border-emerald-500 bg-emerald-50' 
                        : 'border-slate-100 hover:border-emerald-200'
                    }`}
                  >
                    <div className="w-14 h-14 bg-white shadow-sm border border-slate-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Banknote className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-black text-slate-800 uppercase tracking-widest text-sm mb-0.5">Transferência / Numerário</p>
                      <p className="text-xs font-semibold text-slate-400">Comprovação off-line</p>
                    </div>
                  </button>

                  <button
                    onClick={() => selectedMethod && setPaymentStep('confirm')}
                    disabled={!selectedMethod}
                    className="w-full py-4 mt-6 bg-slate-900 hover:bg-black disabled:opacity-50 text-white rounded-xl font-bold uppercase tracking-widest text-xs transition-colors shadow-xl shadow-slate-900/20"
                  >
                    Prosseguir
                  </button>
                </div>
              )}

              {paymentStep === 'confirm' && selectedMethod === 'MPESA' && (
                <div className="space-y-6">
                  <div className="bg-blue-50 rounded-2xl p-5 flex items-start gap-4 border border-blue-100">
                    <Smartphone className="w-8 h-8 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-blue-900 mb-1">Autorização Necessária</p>
                      <p className="text-xs text-blue-700/80 font-medium">
                        Irá receber um prompt Push-USSD no seu celular. Insira o seu PIN M-Pesa para confirmar o débito de MZN {(selectedPayment.totalPagar || 0).toLocaleString('pt-MZ')}.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Número Vodacom Autorizado</label>
                    <input
                      type="tel"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      placeholder="Ex: 84 123 4567"
                      className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 focus:border-red-500 rounded-xl text-slate-800 font-mono font-bold text-lg focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => setPaymentStep('method')}
                      className="flex-1 py-4 bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-bold uppercase tracking-widest text-xs transition-colors"
                    >
                      Voltar
                    </button>
                    <button
                      onClick={processPayment}
                      disabled={!mpesaPhone || mpesaPhone.length < 9}
                      className="flex-[2] py-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-bold uppercase tracking-widest text-xs transition-colors shadow-lg shadow-red-600/30 flex justify-center items-center gap-2"
                    >
                      Enviar Prompt M-Pesa
                    </button>
                  </div>
                </div>
              )}

              {paymentStep === 'confirm' && selectedMethod === 'CASH' && (
                <div className="space-y-6">
                  <div className="bg-amber-50 rounded-2xl p-5 flex items-start gap-4 border border-amber-100">
                    <Banknote className="w-8 h-8 text-amber-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-amber-900 mb-1">Aviso de Recebimento Manual</p>
                      <p className="text-xs text-amber-700/80 font-medium">
                        Ao confirmar através deste canal, você declara sob pena de auditoria que a transação ocorreu off-line por via bancária ou numerário.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => setPaymentStep('method')}
                      className="flex-1 py-4 bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-bold uppercase tracking-widest text-xs transition-colors"
                    >
                      Voltar
                    </button>
                    <button
                      onClick={processPayment}
                      className="flex-[2] py-4 bg-slate-900 hover:bg-black text-white rounded-xl font-bold uppercase tracking-widest text-xs transition-colors shadow-lg shadow-slate-900/30"
                    >
                      Formalizar Recibo
                    </button>
                  </div>
                </div>
              )}

              {paymentStep === 'processing' && (
                <div className="text-center py-12">
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 bg-slate-100 rounded-full"></div>
                    <Loader2 className="w-20 h-20 text-blue-600 animate-spin absolute inset-0 z-10" />
                  </div>
                  <h4 className="text-lg font-black text-slate-800 mb-2">Agiotando Sistemas Bantus...</h4>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Aguardando Hash AT e Blockchain</p>
                </div>
              )}

              {paymentStep === 'success' && (
                <div className="text-center py-8">
                  <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 border-8 border-emerald-50">
                    <CheckCircle className="w-12 h-12 text-emerald-600" />
                  </div>
                  <h4 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Recibo Emitido!</h4>
                  <p className="text-slate-500 font-medium text-sm mb-8">
                    Liquidação de MZN {(selectedPayment?.totalPagar || 0).toLocaleString('pt-MZ')} registada com sucesso no diário.
                  </p>
                  
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-xl font-bold uppercase tracking-widest text-[11px] transition-colors shadow-xl shadow-slate-900/20"
                  >
                    Fechar e Sincronizar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
