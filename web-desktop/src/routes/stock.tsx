import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { 
  Package, AlertTriangle, ArrowDownLeft, ArrowUpRight, 
  Search, RefreshCw, TrendingUp,
  Archive, AlertCircle, CheckCircle2
} from 'lucide-react'
import { useResumoStock, useAlertasStock, useEntradaStock, useSaidaStock, useAjusteStock } from '@/hooks/use-stock'
import { useProdutos } from '@/hooks/use-artigos'
import { formatCurrency } from '@/lib/utils'

export const Route = createFileRoute('/stock')({
  component: StockPage,
})

function StockPage() {
  const [activeTab, setActiveTab] = useState<'resumo' | 'alertas'>('resumo')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState<'entrada' | 'saida' | 'ajuste' | null>(null)
  
  const { data: resumo, isLoading: loadingResumo } = useResumoStock()
  const { data: alertas, isLoading: loadingAlertas } = useAlertasStock()
  const { data: produtos } = useProdutos({ limit: 100 })
  
  const entradaMutation = useEntradaStock()
  const saidaMutation = useSaidaStock()
  const ajusteMutation = useAjusteStock()
  
  const [formData, setFormData] = useState({
    artigoId: '',
    quantidade: 0,
    quantidadeReal: 0,
    motivo: '',
    observacoes: '',
    referencia: ''
  })
  
  const handleEntrada = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await entradaMutation.mutateAsync({
        artigoId: formData.artigoId,
        quantidade: formData.quantidade,
        observacoes: formData.observacoes,
        referencia: formData.referencia
      })
      setShowModal(null)
      setFormData({ artigoId: '', quantidade: 0, quantidadeReal: 0, motivo: '', observacoes: '', referencia: '' })
    } catch (error) {
      console.error('Erro na entrada:', error)
    }
  }
  
  const handleSaida = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await saidaMutation.mutateAsync({
        artigoId: formData.artigoId,
        quantidade: formData.quantidade,
        observacoes: formData.observacoes,
        referencia: formData.referencia
      })
      setShowModal(null)
      setFormData({ artigoId: '', quantidade: 0, quantidadeReal: 0, motivo: '', observacoes: '', referencia: '' })
    } catch (error) {
      console.error('Erro na saída:', error)
    }
  }
  
  const handleAjuste = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await ajusteMutation.mutateAsync({
        artigoId: formData.artigoId,
        quantidadeReal: formData.quantidadeReal,
        motivo: formData.motivo
      })
      setShowModal(null)
      setFormData({ artigoId: '', quantidade: 0, quantidadeReal: 0, motivo: '', observacoes: '', referencia: '' })
    } catch (error) {
      console.error('Erro no ajuste:', error)
    }
  }
  
  const filteredResumo = resumo?.filter(item => 
    item.descricao.toLowerCase().includes(search.toLowerCase()) ||
    item.codigo.toLowerCase().includes(search.toLowerCase())
  ) || []
  
  const totalArtigos = resumo?.length || 0
  const totalValor = resumo?.reduce((acc, item) => acc + (item.valorTotal || 0), 0) || 0
  const totalAlertas = alertas?.length || 0
  const stockZero = resumo?.filter(item => item.stockAtual === 0).length || 0
  
  const getStockStatus = (atual: number, minimo: number) => {
    if (atual === 0) return { label: 'Sem Stock', color: 'bg-[#fee2e2] text-[#991b1b] border-[#fecaca]' }
    if (atual <= minimo) return { label: 'Crítico', color: 'bg-[#fee2e2] text-[#991b1b] border-[#fecaca]' }
    if (atual <= minimo * 2) return { label: 'Baixo', color: 'bg-[#fef3c7] text-[#92400e] border-[#fde68a]' }
    return { label: 'Normal', color: 'bg-[#d1fae5] text-[#065f46] border-[#a7f3d0]' }
  }
  
  return (
    <div className="p-8 bg-[#f8fafc] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0f172a] mb-2">
          Gestão de Stock
        </h1>
        <p className="text-[#64748b]">
          Controle de inventário e movimentações
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#dbeafe] rounded-xl flex items-center justify-center">
              <Archive className="w-6 h-6 text-[#1e3a5f]" />
            </div>
            <div>
              <p className="text-sm text-[#64748b]">Total de Artigos</p>
              <p className="text-2xl font-bold text-[#0f172a]">{totalArtigos}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#dbeafe] rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[#1e3a5f]" />
            </div>
            <div>
              <p className="text-sm text-[#64748b]">Valor Total</p>
              <p className="text-2xl font-bold text-[#0f172a]">{formatCurrency(totalValor)}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#fef3c7] rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-[#92400e]" />
            </div>
            <div>
              <p className="text-sm text-[#64748b]">Alertas</p>
              <p className="text-2xl font-bold text-[#92400e]">{totalAlertas}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#fee2e2] rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-[#991b1b]" />
            </div>
            <div>
              <p className="text-sm text-[#64748b]">Sem Stock</p>
              <p className="text-2xl font-bold text-[#991b1b]">{stockZero}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-4 mb-6">
        <button
          onClick={() => setShowModal('entrada')}
          className="flex items-center gap-2 px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-xl font-medium transition-colors"
        >
          <ArrowDownLeft size={20} />
          Entrada de Stock
        </button>
        <button
          onClick={() => setShowModal('saida')}
          className="flex items-center gap-2 px-4 py-2 bg-[#f59e0b] hover:bg-[#d97706] text-white rounded-xl font-medium transition-colors"
        >
          <ArrowUpRight size={20} />
          Saída de Stock
        </button>
        <button
          onClick={() => setShowModal('ajuste')}
          className="flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-xl font-medium transition-colors"
        >
          <RefreshCw size={20} />
          Ajuste de Stock
        </button>
        
        <div className="flex-1" />
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={20} />
          <input
            type="text"
            placeholder="Pesquisar artigo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 bg-white border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 w-64"
          />
        </div>
      </div>
      
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden">
        <div className="flex border-b border-[#e2e8f0]">
          <button
            onClick={() => setActiveTab('resumo')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'resumo' 
                ? 'text-[#1e3a5f] border-b-2 border-[#1e3a5f]' 
                : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <Package className="inline-block w-4 h-4 mr-2" />
            Resumo de Stock
          </button>
          <button
            onClick={() => setActiveTab('alertas')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'alertas' 
                ? 'text-[#1e3a5f] border-b-2 border-[#1e3a5f]' 
                : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <AlertTriangle className="inline-block w-4 h-4 mr-2" />
            Alertas
            {totalAlertas > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-[#991b1b] text-white text-xs rounded-full">
                {totalAlertas}
              </span>
            )}
          </button>
        </div>
        
        <div className="p-6">
          {activeTab === 'resumo' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e2e8f0]">
                    <th className="text-left py-3 px-4 font-semibold text-[#0f172a]">Código</th>
                    <th className="text-left py-3 px-4 font-semibold text-[#0f172a]">Descrição</th>
                    <th className="text-center py-3 px-4 font-semibold text-[#0f172a]">Stock Atual</th>
                    <th className="text-center py-3 px-4 font-semibold text-[#0f172a]">Mínimo</th>
                    <th className="text-right py-3 px-4 font-semibold text-[#0f172a]">Valor Total</th>
                    <th className="text-center py-3 px-4 font-semibold text-[#0f172a]">Status</th>
                    <th className="text-center py-3 px-4 font-semibold text-[#0f172a]">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingResumo ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#64748b]">
                        <RefreshCw className="inline-block w-6 h-6 animate-spin mr-2" />
                        Carregando...
                      </td>
                    </tr>
                  ) : filteredResumo.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#64748b]">
                        Nenhum artigo encontrado
                      </td>
                    </tr>
                  ) : (
                    filteredResumo.map((item) => {
                      const status = getStockStatus(item.stockAtual, item.stockMinimo)
                      return (
                        <tr key={item.artigoId} className="border-b border-[#e2e8f0]/50 hover:bg-[#f8fafc]">
                          <td className="py-3 px-4 text-[#0f172a] font-medium">{item.codigo}</td>
                          <td className="py-3 px-4 text-[#64748b]">{item.descricao}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`font-bold ${
                              item.stockAtual <= item.stockMinimo ? 'text-[#991b1b]' : 'text-[#0f172a]'
                            }`}>
                              {item.stockAtual}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center text-[#64748b]">{item.stockMinimo}</td>
                          <td className="py-3 px-4 text-right font-medium text-[#0f172a]">
                            {formatCurrency(item.valorTotal)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${status.color}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setFormData({ ...formData, artigoId: item.artigoId })
                                  setShowModal('entrada')
                                }}
                                className="p-1.5 text-[#10b981] hover:bg-[#d1fae5] rounded-lg transition-colors"
                                title="Entrada"
                              >
                                <ArrowDownLeft size={18} />
                              </button>
                              <button
                                onClick={() => {
                                  setFormData({ ...formData, artigoId: item.artigoId })
                                  setShowModal('saida')
                                }}
                                className="p-1.5 text-[#f59e0b] hover:bg-[#fef3c7] rounded-lg transition-colors"
                                title="Saída"
                              >
                                <ArrowUpRight size={18} />
                              </button>
                              <button
                                onClick={() => {
                                  setFormData({ ...formData, artigoId: item.artigoId })
                                  setShowModal('ajuste')
                                }}
                                className="p-1.5 text-[#1e3a5f] hover:bg-[#dbeafe] rounded-lg transition-colors"
                                title="Ajuste"
                              >
                                <RefreshCw size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
          
          {activeTab === 'alertas' && (
            <div className="space-y-4">
              {loadingAlertas ? (
                <div className="py-8 text-center text-[#64748b]">
                  <RefreshCw className="inline-block w-6 h-6 animate-spin mr-2" />
                  Carregando...
                </div>
              ) : alertas?.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-16 h-16 text-[#10b981] mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-[#0f172a] mb-2">Sem Alertas</h3>
                  <p className="text-[#64748b]">Todos os artigos têm stock adequado</p>
                </div>
              ) : (
                alertas?.map((alerta) => (
                  <div key={alerta.artigoId} className="flex items-center gap-4 p-4 bg-[#fef3c7] border border-[#fde68a] rounded-xl">
                    <div className="w-12 h-12 bg-[#fde68a] rounded-xl flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-6 h-6 text-[#92400e]" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-[#0f172a]">{alerta.descricao}</h4>
                      <p className="text-sm text-[#64748b]">Código: {alerta.codigo}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-[#64748b]">
                        Stock Atual: <span className="font-bold text-[#991b1b]">{alerta.stockAtual}</span>
                      </p>
                      <p className="text-sm text-[#64748b]">
                        Mínimo: {alerta.stockMinimo}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setFormData({ ...formData, artigoId: alerta.artigoId })
                        setShowModal('entrada')
                      }}
                      className="px-4 py-2 bg-[#f59e0b] hover:bg-[#d97706] text-white rounded-xl font-medium transition-colors"
                    >
                      Repor Stock
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
      
      {showModal === 'entrada' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-[#0f172a] mb-4 flex items-center gap-2">
              <ArrowDownLeft className="text-[#10b981]" />
              Entrada de Stock
            </h3>
            <form onSubmit={handleEntrada} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Produto</label>
                <select
                  value={formData.artigoId}
                  onChange={(e) => setFormData({ ...formData, artigoId: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  required
                >
                  <option value="">Selecione um produto</option>
                  {produtos?.map((artigo: any) => (
                    <option key={artigo.id} value={artigo.id}>
                      {artigo.codigo} - {artigo.descricao} (Stock: {artigo.stockAtual || 0})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Quantidade</label>
                <input
                  type="number"
                  min={1}
                  value={formData.quantidade}
                  onChange={(e) => setFormData({ ...formData, quantidade: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Referência (opcional)</label>
                <input
                  type="text"
                  value={formData.referencia}
                  onChange={(e) => setFormData({ ...formData, referencia: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  placeholder="Ex: NF-001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Observações</label>
                <textarea
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(null)}
                  className="flex-1 px-4 py-2 border border-[#e2e8f0] text-[#64748b] rounded-xl hover:bg-[#f8fafc] transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={entradaMutation.isPending}
                  className="flex-1 px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                >
                  {entradaMutation.isPending ? 'Processando...' : 'Confirmar Entrada'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {showModal === 'saida' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-[#0f172a] mb-4 flex items-center gap-2">
              <ArrowUpRight className="text-[#f59e0b]" />
              Saída de Stock
            </h3>
            <form onSubmit={handleSaida} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Produto</label>
                <select
                  value={formData.artigoId}
                  onChange={(e) => setFormData({ ...formData, artigoId: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  required
                >
                  <option value="">Selecione um produto</option>
                  {produtos?.map((artigo: any) => (
                    <option key={artigo.id} value={artigo.id}>
                      {artigo.codigo} - {artigo.descricao} (Stock: {artigo.stockAtual || 0})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Quantidade</label>
                <input
                  type="number"
                  min={1}
                  value={formData.quantidade}
                  onChange={(e) => setFormData({ ...formData, quantidade: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Referência (opcional)</label>
                <input
                  type="text"
                  value={formData.referencia}
                  onChange={(e) => setFormData({ ...formData, referencia: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  placeholder="Ex: FT-001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Observações</label>
                <textarea
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(null)}
                  className="flex-1 px-4 py-2 border border-[#e2e8f0] text-[#64748b] rounded-xl hover:bg-[#f8fafc] transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saidaMutation.isPending}
                  className="flex-1 px-4 py-2 bg-[#f59e0b] hover:bg-[#d97706] text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                >
                  {saidaMutation.isPending ? 'Processando...' : 'Confirmar Saída'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {showModal === 'ajuste' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-[#0f172a] mb-4 flex items-center gap-2">
              <RefreshCw className="text-[#1e3a5f]" />
              Ajuste de Stock
            </h3>
            <form onSubmit={handleAjuste} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Produto</label>
                <select
                  value={formData.artigoId}
                  onChange={(e) => setFormData({ ...formData, artigoId: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  required
                >
                  <option value="">Selecione um produto</option>
                  {produtos?.map((artigo: any) => (
                    <option key={artigo.id} value={artigo.id}>
                      {artigo.codigo} - {artigo.descricao} (Stock: {artigo.stockAtual || 0})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Quantidade Real (Contagem Física)</label>
                <input
                  type="number"
                  min={0}
                  value={formData.quantidadeReal}
                  onChange={(e) => setFormData({ ...formData, quantidadeReal: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#64748b] mb-1">Motivo do Ajuste</label>
                <select
                  value={formData.motivo}
                  onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                  className="w-full px-4 py-2 border border-[#e2e8f0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 bg-[#f8fafc]"
                  required
                >
                  <option value="">Selecione o motivo</option>
                  <option value="Inventário físico">Inventário físico</option>
                  <option value="Quebra">Quebra</option>
                  <option value="Avaria">Avaria</option>
                  <option value="Erro de entrada">Erro de entrada</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(null)}
                  className="flex-1 px-4 py-2 border border-[#e2e8f0] text-[#64748b] rounded-xl hover:bg-[#f8fafc] transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={ajusteMutation.isPending}
                  className="flex-1 px-4 py-2 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                >
                  {ajusteMutation.isPending ? 'Processando...' : 'Confirmar Ajuste'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
