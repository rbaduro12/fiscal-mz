import { createFileRoute } from '@tanstack/react-router'
import { 
  CreditCard, CheckCircle, Clock, AlertCircle, Download, 
  ArrowRight, Smartphone, Banknote, Shield,
  ChevronRight, Eye, X
} from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/my-payments')({
  component: MyPaymentsPage,
})

const MOCK_PAYMENTS = [
  {
    id: 'PAY-2024-0001',
    description: 'Fatura FT/2024/0001 - Janeiro 2024',
    amount: 15000,
    method: 'M-Pesa',
    date: '2024-02-05',
    status: 'CONFIRMADO',
    reference: 'MP240205123456',
    documentId: 'FT/2024/0001'
  },
  {
    id: 'PAY-2024-0002',
    description: 'Proforma PF/2024/0001 - Despacho Aduaneiro',
    amount: 8500,
    method: 'Transferência Bancária',
    date: null,
    status: 'PENDENTE',
    reference: null,
    documentId: 'PF/2024/0001',
    dueDate: '2024-02-15'
  },
  {
    id: 'PAY-2024-0003',
    description: 'Fatura FT/2024/0002 - Fevereiro 2024',
    amount: 15000,
    method: null,
    date: null,
    status: 'PENDENTE',
    reference: null,
    documentId: 'FT/2024/0002',
    dueDate: '2024-03-05'
  },
  {
    id: 'PAY-2023-0156',
    description: 'Fatura FT/2023/0156 - Registro Empresa',
    amount: 25000,
    method: 'M-Pesa',
    date: '2023-12-18',
    status: 'CONFIRMADO',
    reference: 'MP231218789012',
    documentId: 'FT/2023/0156'
  }
]

function MyPaymentsPage() {
  const [selectedPayment, setSelectedPayment] = useState<typeof MOCK_PAYMENTS[0] | null>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState<'mpesa' | 'bank' | 'card' | null>(null)
  const [paymentStep, setPaymentStep] = useState<'method' | 'confirm' | 'processing' | 'success'>('method')
  const [mpesaPhone, setMpesaPhone] = useState('')

  const pendingPayments = MOCK_PAYMENTS.filter(p => p.status === 'PENDENTE')
  const completedPayments = MOCK_PAYMENTS.filter(p => p.status === 'CONFIRMADO')
  const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0)

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { bg: string; text: string; label: string; icon: any }> = {
      'CONFIRMADO': { 
        bg: 'bg-[#10b981]/10', 
        text: 'text-[#065f46]', 
        label: 'Confirmado',
        icon: CheckCircle
      },
      'PENDENTE': { 
        bg: 'bg-[#f59e0b]/10', 
        text: 'text-[#92400e]', 
        label: 'Pendente',
        icon: Clock
      },
      'FALHADO': { 
        bg: 'bg-red-100', 
        text: 'text-red-600', 
        label: 'Falhado',
        icon: AlertCircle
      }
    }
    return configs[status] || configs['PENDENTE']
  }

  const handlePayment = (payment: typeof MOCK_PAYMENTS[0]) => {
    setSelectedPayment(payment)
    setShowPaymentModal(true)
    setPaymentStep('method')
    setSelectedMethod(null)
  }

  const processPayment = async () => {
    setPaymentStep('processing')
    // Simular processamento
    await new Promise(resolve => setTimeout(resolve, 2000))
    setPaymentStep('success')
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-bold text-[#0f172a] mb-1">
            Meus Pagamentos
          </h1>
          <p className="text-[#64748b]">
            Gerencie seus pagamentos e visualize histórico
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-[#1e3a5f] to-[#152a45] rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-white/80 text-sm">Pendentes</span>
          </div>
          <p className="text-3xl font-bold font-bold">
            MZN {totalPending.toLocaleString('pt-MZ')}
          </p>
          <p className="text-white/80 text-sm mt-1">
            {pendingPayments.length} pagamento(s) pendente(s)
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e2e8f0]">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-[#10b981]/10 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-[#065f46]" />
            </div>
            <span className="text-[#64748b] text-sm">Confirmados</span>
          </div>
          <p className="text-3xl font-bold font-bold text-[#0f172a]">
            {completedPayments.length}
          </p>
          <p className="text-[#64748b] text-sm mt-1">
            Este ano
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e2e8f0]">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-[#f59e0b]/10 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-[#92400e]" />
            </div>
            <span className="text-[#64748b] text-sm">Método preferido</span>
          </div>
          <p className="text-3xl font-bold font-bold text-[#0f172a]">
            M-Pesa
          </p>
          <p className="text-[#64748b] text-sm mt-1">
            80% dos pagamentos
          </p>
        </div>
      </div>

      {/* Pending Payments Section */}
      {pendingPayments.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e2e8f0] mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold font-semibold text-[#0f172a]">
                Pagamentos Pendentes
              </h2>
              <p className="text-sm text-[#64748b]">
                Efetue o pagamento para evitar atrasos
              </p>
            </div>
            <span className="px-4 py-2 bg-[#f59e0b]/10 text-[#92400e] rounded-full text-sm font-medium">
              {pendingPayments.length} pendente(s)
            </span>
          </div>

          <div className="space-y-4">
            {pendingPayments.map((payment) => (
              <div 
                key={payment.id}
                className="p-4 border border-[#e2e8f0] rounded-xl hover:border-[#1e3a5f] transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-sm text-[#1e3a5f]">
                        {payment.documentId}
                      </span>
                      <span className="px-2 py-1 bg-[#f59e0b]/10 text-[#92400e] text-xs rounded-full">
                        Pendente
                      </span>
                      {payment.dueDate && new Date(payment.dueDate) < new Date() && (
                        <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                          Atrasado
                        </span>
                      )}
                    </div>
                    <h3 className="font-medium text-[#0f172a]">{payment.description}</h3>
                    <p className="text-sm text-[#64748b]">
                      Vencimento: {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString('pt-MZ') : 'N/A'}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <p className="text-xl font-mono font-bold text-[#0f172a]">
                      MZN {payment.amount.toLocaleString('pt-MZ')}
                    </p>
                    <button
                      onClick={() => handlePayment(payment)}
                      className="flex items-center gap-2 px-6 py-3 bg-[#1e3a5f] hover:bg-[#0f172a] text-white rounded-xl font-medium transition-colors"
                    >
                      Pagar agora
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment History */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e2e8f0]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold font-semibold text-[#0f172a]">
              Histórico de Pagamentos
            </h2>
            <p className="text-sm text-[#64748b]">
              Todos os seus pagamentos realizados
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-[#e2e8f0] hover:border-[#1e3a5f] rounded-xl text-[#64748b] hover:text-[#1e3a5f] transition-colors">
            <Download className="w-4 h-4" />
            Exportar
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#e2e8f0]">
                <th className="text-left py-3 px-4 text-sm font-medium text-[#94a3b8]">Referência</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#94a3b8]">Descrição</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#94a3b8]">Data</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-[#94a3b8]">Valor</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-[#94a3b8]">Método</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-[#94a3b8]">Status</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {MOCK_PAYMENTS.map((payment) => {
                const statusConfig = getStatusConfig(payment.status)
                const StatusIcon = statusConfig.icon
                
                return (
                  <tr key={payment.id} className="border-b border-[#e2e8f0]/50 hover:bg-[#f1f5f9]/30 transition-colors">
                    <td className="py-4 px-4">
                      <span className="font-mono text-sm text-[#0f172a]">{payment.id}</span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-[#0f172a]">{payment.description}</p>
                      {payment.documentId && (
                        <p className="text-xs text-[#94a3b8]">Doc: {payment.documentId}</p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-sm text-[#64748b]">
                      {payment.date 
                        ? new Date(payment.date).toLocaleDateString('pt-MZ')
                        : '-'
                      }
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-[#0f172a]">
                      MZN {payment.amount.toLocaleString('pt-MZ')}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {payment.method ? (
                        <span className="text-sm text-[#64748b]">{payment.method}</span>
                      ) : (
                        <span className="text-sm text-[#94a3b8]">-</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-end gap-2">
                        {payment.status === 'PENDENTE' ? (
                          <button
                            onClick={() => handlePayment(payment)}
                            className="px-3 py-1.5 bg-[#1e3a5f] hover:bg-[#0f172a] text-white text-xs rounded-lg transition-colors"
                          >
                            Pagar
                          </button>
                        ) : (
                          <>
                            <button className="p-2 hover:bg-[#f1f5f9] rounded-lg text-[#94a3b8] hover:text-[#0f172a] transition-colors">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-2 hover:bg-[#f1f5f9] rounded-lg text-[#94a3b8] hover:text-[#0f172a] transition-colors">
                              <Download className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-[#0f172a] p-6 text-white">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold font-semibold">
                  {paymentStep === 'success' ? 'Pagamento Confirmado!' : 'Efetuar Pagamento'}
                </h3>
                {paymentStep !== 'success' && (
                  <button 
                    onClick={() => setShowPaymentModal(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              {paymentStep !== 'success' && (
                <div className="mt-4">
                  <p className="text-white/80 text-sm">{selectedPayment.description}</p>
                  <p className="text-3xl font-bold font-bold mt-2">
                    MZN {selectedPayment.amount.toLocaleString('pt-MZ')}
                  </p>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              {paymentStep === 'method' && (
                <div className="space-y-4">
                  <p className="text-[#0f172a] font-medium mb-4">Selecione o método de pagamento:</p>
                  
                  <button
                    onClick={() => setSelectedMethod('mpesa')}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                      selectedMethod === 'mpesa' 
                        ? 'border-[#1e3a5f] bg-[#1e3a5f]/5' 
                        : 'border-[#e2e8f0] hover:border-[#1e3a5f]'
                    }`}
                  >
                    <div className="w-12 h-12 bg-[#10b981]/10 rounded-xl flex items-center justify-center">
                      <Smartphone className="w-6 h-6 text-[#065f46]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium text-[#0f172a]">M-Pesa</p>
                      <p className="text-sm text-[#64748b]">Pagamento via celular</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#94a3b8]" />
                  </button>

                  <button
                    onClick={() => setSelectedMethod('bank')}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                      selectedMethod === 'bank' 
                        ? 'border-[#1e3a5f] bg-[#1e3a5f]/5' 
                        : 'border-[#e2e8f0] hover:border-[#1e3a5f]'
                    }`}
                  >
                    <div className="w-12 h-12 bg-[#f59e0b]/10 rounded-xl flex items-center justify-center">
                      <Banknote className="w-6 h-6 text-[#92400e]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium text-[#0f172a]">Transferência Bancária</p>
                      <p className="text-sm text-[#64748b]">Depósito ou transferência</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#94a3b8]" />
                  </button>

                  <button
                    onClick={() => setSelectedMethod('card')}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                      selectedMethod === 'card' 
                        ? 'border-[#1e3a5f] bg-[#1e3a5f]/5' 
                        : 'border-[#e2e8f0] hover:border-[#1e3a5f]'
                    }`}
                  >
                    <div className="w-12 h-12 bg-[#0f172a]/10 rounded-xl flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-[#0f172a]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium text-[#0f172a]">Cartão de Crédito/Débito</p>
                      <p className="text-sm text-[#64748b]">Visa, Mastercard</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#94a3b8]" />
                  </button>

                  <button
                    onClick={() => selectedMethod && setPaymentStep('confirm')}
                    disabled={!selectedMethod}
                    className="w-full py-3 bg-[#1e3a5f] hover:bg-[#0f172a] disabled:opacity-50 text-white rounded-xl font-medium transition-colors mt-4"
                  >
                    Continuar
                  </button>
                </div>
              )}

              {paymentStep === 'confirm' && selectedMethod === 'mpesa' && (
                <div className="space-y-4">
                  <div className="bg-[#10b981]/10 rounded-xl p-4 flex items-center gap-3">
                    <Shield className="w-5 h-5 text-[#065f46]" />
                    <p className="text-sm text-[#0f172a]">
                      Você receberá um prompt no seu celular para confirmar o pagamento
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#0f172a] mb-2">
                      Número M-Pesa
                    </label>
                    <input
                      type="tel"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      placeholder="+258 84 XXX XXXX"
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f]"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setPaymentStep('method')}
                      className="flex-1 py-3 border border-[#e2e8f0] hover:border-[#1e3a5f] text-[#0f172a] rounded-xl font-medium transition-colors"
                    >
                      Voltar
                    </button>
                    <button
                      onClick={processPayment}
                      disabled={!mpesaPhone}
                      className="flex-1 py-3 bg-[#1e3a5f] hover:bg-[#0f172a] disabled:opacity-50 text-white rounded-xl font-medium transition-colors"
                    >
                      Confirmar Pagamento
                    </button>
                  </div>
                </div>
              )}

              {paymentStep === 'processing' && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 relative">
                    <div className="absolute inset-0 border-4 border-[#e2e8f0] rounded-full" />
                    <div className="absolute inset-0 border-4 border-[#1e3a5f] rounded-full border-t-transparent animate-spin" />
                  </div>
                  <p className="text-[#0f172a] font-medium">Processando pagamento...</p>
                  <p className="text-sm text-[#64748b] mt-1">
                    Aguarde a confirmação do {selectedMethod === 'mpesa' ? 'M-Pesa' : 'banco'}
                  </p>
                </div>
              )}

              {paymentStep === 'success' && (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-[#10b981]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-10 h-10 text-[#065f46]" />
                  </div>
                  <h4 className="text-xl font-bold font-semibold text-[#0f172a] mb-2">
                    Pagamento Confirmado!
                  </h4>
                  <p className="text-[#64748b] mb-6">
                    Seu pagamento de MZN {selectedPayment.amount.toLocaleString('pt-MZ')} foi processado com sucesso.
                  </p>
                  <div className="bg-[#f8fafc] rounded-xl p-4 mb-6 text-left">
                    <p className="text-sm text-[#94a3b8]">Referência:</p>
                    <p className="font-mono text-[#0f172a]">MP240215{Math.floor(Math.random() * 1000000)}</p>
                  </div>
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="w-full py-3 bg-[#1e3a5f] hover:bg-[#0f172a] text-white rounded-xl font-medium transition-colors"
                  >
                    Concluir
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
