import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { ArrowLeft, Plus, Trash2, Loader2, Send, Building2, Calculator, AlertCircle } from 'lucide-react'
import { useState, useMemo } from 'react'
import { api } from '@/lib/api'

export const Route = createFileRoute('/quotes/new')({
  component: NovaCotacaoPage,
})

const IVA_PADRAO = 17

interface Item {
  id: string
  descricao: string
  quantidade: number
  precoUnitario: number
  ivaPercent: number
}

export default function NovaCotacaoPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/quotes/new' }) as any
  const empresaId = search.empresaId as string
  const nomeEmpresa = search.nome as string
  const nuitEmpresa = search.nuit as string
  
  const [itens, setItens] = useState<Item[]>([])
  const [validadeDias, setValidadeDias] = useState(30)
  const [observacoes, setObservacoes] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  // Cálculos automáticos
  const totais = useMemo(() => {
    const subtotal = itens.reduce((acc, item) => acc + (item.quantidade * item.precoUnitario), 0)
    const totalIva = itens.reduce((acc, item) => {
      const itemTotal = item.quantidade * item.precoUnitario
      return acc + (itemTotal * item.ivaPercent / 100)
    }, 0)
    return {
      subtotal,
      totalIva,
      total: subtotal + totalIva
    }
  }, [itens])

  const adicionarItem = () => {
    const novoItem: Item = {
      id: crypto.randomUUID(),
      descricao: '',
      quantidade: 1,
      precoUnitario: 0,
      ivaPercent: IVA_PADRAO
    }
    setItens([...itens, novoItem])
    setErro('')
  }

  const atualizarItem = (id: string, campo: keyof Item, valor: any) => {
    setItens(itens.map(item => 
      item.id === id ? { ...item, [campo]: valor } : item
    ))
    setErro('')
  }

  const removerItem = (id: string) => {
    setItens(itens.filter(item => item.id !== id))
  }

  const handleEnviar = async () => {
    setErro('')
    
    if (!empresaId) {
      setErro('Erro: Empresa não selecionada. Volte e selecione uma empresa.')
      return
    }
    if (itens.length === 0) {
      setErro('Adicione pelo menos um item à cotação')
      return
    }
    if (itens.some(i => !i.descricao.trim())) {
      setErro('Preencha a descrição de todos os itens')
      return
    }
    if (itens.some(i => i.quantidade <= 0 || i.precoUnitario < 0)) {
      setErro('Quantidade e preço devem ser maiores que zero')
      return
    }

    setEnviando(true)
    try {
      const payload = {
        clienteId: empresaId,
        itens: itens.map(i => ({
          artigoId: i.id,
          descricao: i.descricao.trim(),
          quantidade: Number(i.quantidade),
          precoUnitario: Number(i.precoUnitario),
          desconto: 0,
          taxaIva: Number(i.ivaPercent)
        })),
        validadeDias: Number(validadeDias),
        observacoes: observacoes.trim()
      }
      
      const { data } = await api.post('/cotacoes', payload)
      
      // Redirecionar com mensagem de sucesso
      navigate({ to: '/quotes' })
      
      // Mostrar alerta de sucesso (pode ser substituído por toast)
      setTimeout(() => {
        alert(`✅ Cotação ${data.numero} enviada com sucesso para ${nomeEmpresa}!\n\nA empresa cliente será notificada e poderá aceitar ou rejeitar a cotação.`)
      }, 100)
      
    } catch (error: any) {
      console.error('Erro ao criar cotação:', error)
      setErro(error.response?.data?.message || error.message || 'Erro ao criar cotação. Tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  const formatarMoeda = (valor: number) => {
    return valor.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  if (!empresaId) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center">
        <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-[#0f172a] mb-2">Empresa não selecionada</h1>
        <p className="text-[#64748b] mb-4">Você precisa selecionar uma empresa para criar uma cotação.</p>
        <button
          onClick={() => navigate({ to: '/quotes' })}
          className="px-6 py-3 bg-[#1e3a5f] text-white rounded-xl font-medium hover:bg-[#152a45] transition-colors"
        >
          Voltar para Cotações
        </button>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-6xl mx-auto bg-[#f8fafc] min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate({ to: '/quotes' })}
          className="p-2 hover:bg-white rounded-xl text-[#64748b] transition-colors border border-[#e2e8f0]"
          disabled={enviando}
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#0f172a]">Nova Cotação</h1>
          <div className="flex items-center gap-2 text-[#64748b]">
            <Building2 size={16} />
            <span>Para:</span>
            <strong className="text-[#1e3a5f]">{nomeEmpresa}</strong>
            {nuitEmpresa && <span className="text-sm">(NUIT: {nuitEmpresa})</span>}
          </div>
        </div>
      </div>

      {erro && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle size={20} />
          <span>{erro}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna Principal - Itens */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lista de Itens */}
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-[#0f172a] flex items-center gap-2">
                <Calculator size={20} className="text-[#1e3a5f]" />
                Itens da Cotação
              </h2>
              <button
                onClick={adicionarItem}
                disabled={enviando}
                className="flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] hover:bg-[#152a45] disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
              >
                <Plus size={18} />
                Adicionar Item
              </button>
            </div>

            {itens.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-[#e2e8f0] rounded-xl">
                <div className="w-16 h-16 bg-[#f8fafc] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus size={32} className="text-[#94a3b8]" />
                </div>
                <p className="text-[#64748b] font-medium">Nenhum item adicionado</p>
                <p className="text-sm text-[#94a3b8] mt-1">Clique em "Adicionar Item" para começar</p>
              </div>
            ) : (
              <div className="space-y-4">
                {itens.map((item, index) => (
                  <div key={item.id} className="p-4 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-[#64748b]">Item #{index + 1}</span>
                      <button
                        onClick={() => removerItem(item.id)}
                        disabled={enviando}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="md:col-span-2">
                        <label className="text-xs font-medium text-[#64748b] mb-1 block">Descrição do Item *</label>
                        <input
                          type="text"
                          value={item.descricao}
                          onChange={(e) => atualizarItem(item.id, 'descricao', e.target.value)}
                          placeholder="Ex: Serviço de consultoria, Produto XYZ..."
                          className="w-full px-3 py-2 bg-white border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
                          disabled={enviando}
                        />
                      </div>
                      
                      <div>
                        <label className="text-xs font-medium text-[#64748b] mb-1 block">Quantidade *</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantidade}
                          onChange={(e) => atualizarItem(item.id, 'quantidade', Number(e.target.value))}
                          className="w-full px-3 py-2 bg-white border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
                          disabled={enviando}
                        />
                      </div>
                      
                      <div>
                        <label className="text-xs font-medium text-[#64748b] mb-1 block">Preço Unitário (MZN) *</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.precoUnitario}
                          onChange={(e) => atualizarItem(item.id, 'precoUnitario', Number(e.target.value))}
                          className="w-full px-3 py-2 bg-white border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
                          disabled={enviando}
                        />
                      </div>
                      
                      <div>
                        <label className="text-xs font-medium text-[#64748b] mb-1 block">Taxa IVA (%)</label>
                        <select
                          value={item.ivaPercent}
                          onChange={(e) => atualizarItem(item.id, 'ivaPercent', Number(e.target.value))}
                          className="w-full px-3 py-2 bg-white border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
                          disabled={enviando}
                        >
                          <option value={17}>17% (Padrão)</option>
                          <option value={16}>16%</option>
                          <option value={5}>5%</option>
                          <option value={0}>Isento (0%)</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="text-xs font-medium text-[#64748b] mb-1 block">Total com IVA</label>
                        <div className="px-3 py-2 bg-[#dbeafe] rounded-lg font-mono font-semibold text-[#1e3a5f]">
                          MZN {formatarMoeda(item.quantidade * item.precoUnitario * (1 + item.ivaPercent / 100))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Configurações */}
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-6">
            <h2 className="text-lg font-semibold text-[#0f172a] mb-4">Configurações da Cotação</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[#64748b] mb-2 block">Validade da Cotação</label>
                <select
                  value={validadeDias}
                  onChange={(e) => setValidadeDias(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
                  disabled={enviando}
                >
                  <option value={7}>7 dias</option>
                  <option value={15}>15 dias</option>
                  <option value={30}>30 dias (Padrão)</option>
                  <option value={45}>45 dias</option>
                  <option value={60}>60 dias</option>
                  <option value={90}>90 dias</option>
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-[#64748b] mb-2 block">Observações / Termos e Condições</label>
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Ex: Prazo de entrega: 15 dias úteis após confirmação. Pagamento: 50% adiantado, 50% na entrega."
                  rows={3}
                  className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 resize-none"
                  disabled={enviando}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Coluna Lateral - Resumo */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-6 sticky top-8">
            <h2 className="text-lg font-semibold text-[#0f172a] mb-6 flex items-center gap-2">
              <Calculator size={20} className="text-[#1e3a5f]" />
              Resumo
            </h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between py-2 border-b border-[#e2e8f0]">
                <span className="text-[#64748b]">Subtotal (sem IVA)</span>
                <span className="font-mono text-[#0f172a]">MZN {formatarMoeda(totais.subtotal)}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-[#e2e8f0]">
                <span className="text-[#64748b]">Total IVA</span>
                <span className="font-mono text-[#0f172a]">MZN {formatarMoeda(totais.totalIva)}</span>
              </div>
              
              <div className="flex justify-between py-3 bg-[#dbeafe] -mx-6 px-6 rounded-lg">
                <span className="font-semibold text-[#0f172a]">TOTAL</span>
                <span className="font-mono text-xl font-bold text-[#1e3a5f]">
                  MZN {formatarMoeda(totais.total)}
                </span>
              </div>
            </div>

            <button
              onClick={handleEnviar}
              disabled={enviando || itens.length === 0}
              className="w-full py-4 bg-[#1e3a5f] hover:bg-[#152a45] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
            >
              {enviando ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Enviar Cotação
                </>
              )}
            </button>

            <button
              onClick={() => navigate({ to: '/quotes' })}
              disabled={enviando}
              className="w-full mt-3 py-3 border border-[#e2e8f0] hover:border-[#94a3b8] text-[#64748b] hover:text-[#0f172a] rounded-xl font-medium transition-colors"
            >
              Cancelar
            </button>

            {itens.length === 0 && (
              <p className="mt-4 text-xs text-center text-[#94a3b8]">
                Adicione pelo menos um item para enviar a cotação
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
