import { createFileRoute } from '@tanstack/react-router'
import { CreditCard, ArrowRight, Loader2, CheckCircle, Clock, AlertCircle, QrCode } from 'lucide-react'
import { FiscalCard } from '@/components/ui/fiscal-card'
import { FiscalBadge } from '@/components/ui/fiscal-badge'
import { useProformas } from '@/hooks/use-documentos'
import type { Proforma } from '@/types'
import { useState } from 'react'

export const Route = createFileRoute('/payments')({
  component: PaymentsPage,
})

const metodosPagamento = [
  { id: 'MPESA', nome: 'M-Pesa', cor: 'bg-red-500', icon: '📱' },
  { id: 'EMOLA', nome: 'E-Mola', cor: 'bg-blue-500', icon: '💳' },
  { id: 'BIM', nome: 'BIM Pay', cor: 'bg-green-500', icon: '🏦' },
  { id: 'CASH', nome: 'Dinheiro', cor: 'bg-yellow-500', icon: '💵' },
  { id: 'CARTAO', nome: 'Cartão', cor: 'bg-purple-500', icon: '💳' },
]

function PaymentsPage() {
  const { data: proformasData, isLoading } = useProformas({ estado: 'EMITIDA', limit: 20 })
  const [proformaSelecionada, setProformaSelecionada] = useState<string | null>(null)
  const [metodoSelecionado, setMetodoSelecionado] = useState<string>('')
  const [telefone, setTelefone] = useState('')
  const [valorPago, setValorPago] = useState('')
  const [processing, setProcessing] = useState(false)
  
  const proformas = proformasData || []
  
  const proformaAtual = proformas.find((p: Proforma) => p.id === proformaSelecionada)
  
  const handlePagamento = async () => {
    if (!proformaSelecionada || !metodoSelecionado) return
    
    setProcessing(true)
    // Simulação de processamento - em produção chamaria a API
    await new Promise(r => setTimeout(r, 2000))
    setProcessing(false)
    alert('Pagamento processado com sucesso!')
    setProformaSelecionada(null)
    setMetodoSelecionado('')
  }
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-[#1e3a5f] animate-spin" />
          <p className="text-[#64748b]">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0f172a]">Pagamentos</h1>
        <p className="text-[#64748b] mt-1">Efetue pagamentos de proformas e faturas</p>
      </div>

      {!proformaSelecionada ? (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <FiscalCard className="bg-gradient-to-br from-[#1e3a5f]/10 to-[#1e3a5f]/5">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#1e3a5f]/10 rounded-lg">
                  <CreditCard className="w-6 h-6 text-[#1e3a5f]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#0f172a]">
                    MZN {proformas.reduce((acc: number, p: Proforma) => acc + (p.totalPagar || 0), 0).toLocaleString('pt-MZ')}
                  </p>
                  <p className="text-sm text-[#64748b]">Total a pagar</p>
                </div>
              </div>
            </FiscalCard>

            <FiscalCard className="bg-gradient-to-br from-[#f59e0b]/10 to-[#f59e0b]/5">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#f59e0b]/10 rounded-lg">
                  <Clock className="w-6 h-6 text-[#92400e]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#0f172a]">{proformas.length}</p>
                  <p className="text-sm text-[#64748b]">Proformas pendentes</p>
                </div>
              </div>
            </FiscalCard>

            <FiscalCard className="bg-gradient-to-br from-[#10b981]/10 to-[#10b981]/5">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#10b981]/10 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-[#065f46]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#0f172a]">0</p>
                  <p className="text-sm text-[#64748b]">Pagamentos hoje</p>
                </div>
              </div>
            </FiscalCard>
          </div>

          {/* Lista de Proformas */}
          <FiscalCard>
            <h2 className="text-lg font-semibold mb-4 text-[#0f172a]">Proformas Pendentes</h2>
            
            {proformas.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-[#065f46] mx-auto mb-4" />
                <p className="text-[#64748b]">Nenhuma proforma pendente!</p>
                <p className="text-sm text-[#94a3b8] mt-2">Todas as suas proformas estão pagas.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {proformas.map((proforma: Proforma) => (
                  <div 
                    key={proforma.id}
                    className="p-4 border border-[#e2e8f0] rounded-xl hover:border-[#1e3a5f] transition-colors cursor-pointer"
                    onClick={() => {
                      setProformaSelecionada(proforma.id)
                      setValorPago(proforma.totalPagar?.toString() || '')
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#1e3a5f]/10 rounded-xl flex items-center justify-center">
                          <CreditCard className="w-6 h-6 text-[#1e3a5f]" />
                        </div>
                        <div>
                          <p className="font-mono text-sm text-[#1e3a5f]">{proforma.numeroCompleto}</p>
                          <p className="font-medium text-[#0f172a]">{proforma.entidade?.nome}</p>
                          <p className="text-sm text-[#64748b]">
                            Vence em {proforma.dataValidade 
                              ? new Date(proforma.dataValidade).toLocaleDateString('pt-MZ')
                              : 'N/A'
                            }
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xl font-bold text-[#0f172a]">
                          MZN {proforma.totalPagar?.toLocaleString('pt-MZ')}
                        </p>
                        <FiscalBadge status="PENDENTE" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </FiscalCard>
        </>
      ) : (
        /* Tela de Pagamento */
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setProformaSelecionada(null)}
            className="mb-4 text-[#1e3a5f] hover:underline flex items-center gap-2"
          >
            <ArrowRight className="rotate-180" size={16} />
            Voltar para lista
          </button>
          
          <FiscalCard>
            <div className="text-center mb-6">
              <p className="text-[#64748b] mb-2">Pagamento da proforma</p>
              <p className="font-mono text-3xl font-bold text-[#0f172a]">{proformaAtual?.numeroCompleto}</p>
              <p className="text-4xl font-bold text-[#1e3a5f] mt-4">
                MZN {proformaAtual?.totalPagar?.toLocaleString('pt-MZ')}
              </p>
            </div>
            
            {/* Métodos de Pagamento */}
            <div className="mb-6">
              <label className="text-sm text-[#64748b] block mb-3">Selecione o método de pagamento</label>
              <div className="grid grid-cols-3 gap-3">
                {metodosPagamento.map((metodo) => (
                  <button
                    key={metodo.id}
                    onClick={() => setMetodoSelecionado(metodo.id)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      metodoSelecionado === metodo.id
                        ? 'border-[#1e3a5f] bg-[#1e3a5f]/10'
                        : 'border-[#e2e8f0] hover:border-[#1e3a5f]/50'
                    }`}
                  >
                    <div className="text-2xl mb-2">{metodo.icon}</div>
                    <p className="text-sm font-medium text-[#0f172a]">{metodo.nome}</p>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Campos específicos por método */}
            {metodoSelecionado && (
              <div className="space-y-4 mb-6">
                {(metodoSelecionado === 'MPESA' || metodoSelecionado === 'EMOLA' || metodoSelecionado === 'BIM') && (
                  <div>
                    <label className="text-sm text-[#64748b] block mb-2">Número de telefone</label>
                    <input
                      type="tel"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="+258 84 123 4567"
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
                    />
                    <p className="text-xs text-[#94a3b8] mt-1">
                      Você receberá uma notificação no seu telemóvel para confirmar o pagamento.
                    </p>
                  </div>
                )}
                
                <div>
                  <label className="text-sm text-[#64748b] block mb-2">Valor a pagar</label>
                  <input
                    type="number"
                    value={valorPago}
                    onChange={(e) => setValorPago(e.target.value)}
                    className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
                  />
                </div>
              </div>
            )}
            
            {/* QR Code para mobile */}
            {metodoSelecionado && (
              <div className="text-center mb-6 p-4 bg-[#f1f5f9]/30 rounded-xl">
                <QrCode className="w-8 h-8 text-[#1e3a5f] mx-auto mb-2" />
                <p className="text-sm text-[#64748b]">
                  Prefere pagar pelo telemóvel?
                </p>
                <p className="text-xs text-[#94a3b8]">
                  Escaneie o QR code com a sua app bancária
                </p>
                <div className="w-32 h-32 bg-white mx-auto mt-3 rounded-lg flex items-center justify-center border border-[#e2e8f0]">
                  <span className="text-xs text-[#94a3b8]">QR Code</span>
                </div>
              </div>
            )}
            
            {/* Botão de pagamento */}
            <button
              onClick={handlePagamento}
              disabled={!metodoSelecionado || processing}
              className="w-full py-4 bg-[#1e3a5f] hover:bg-[#1e3a5f]-hover disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <CreditCard size={20} />
                  Confirmar Pagamento
                </>
              )}
            </button>
            
            <div className="mt-4 flex items-center gap-2 justify-center text-sm text-[#94a3b8]">
              <AlertCircle size={16} />
              <span>Pagamento seguro processado localmente</span>
            </div>
          </FiscalCard>
        </div>
      )}
    </div>
  )
}
