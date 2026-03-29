import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { ArrowLeft, Building2, Package, Search, ShoppingCart, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useMarketplaceCatalogo, useSolicitarCotacaoB2B } from '@/hooks/use-marketplace'
import { useAuth } from '@/contexts/auth-context'

export const Route = createFileRoute('/marketplace/$empresaId')({
  component: CatalogoEmpresaPage,
})

function CatalogoEmpresaPage() {
  const { empresaId } = Route.useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [carrinho, setCarrinho] = useState<{ artigoId: string, quantidade: number, artigo: any }[]>([])

  const { data: responseData, isLoading } = useMarketplaceCatalogo(empresaId, { search: search || undefined })
  const { mutateAsync: solicitarCotacao, isPending: isSolicitando } = useSolicitarCotacaoB2B()

  const empresa = responseData?.empresa
  const artigos = responseData?.artigos

  const handleAdicionarAoCarrinho = (artigo: any) => {
    setCarrinho((prev) => {
      const exists = prev.find(item => item.artigoId === artigo.id)
      if (exists) {
        return prev.map(item => item.artigoId === artigo.id ? { ...item, quantidade: item.quantidade + 1 } : item)
      }
      return [...prev, { artigoId: artigo.id, quantidade: 1, artigo }]
    })
  }

  const handleRemoverDoCarrinho = (artigoId: string) => {
    setCarrinho((prev) => prev.filter(item => item.artigoId !== artigoId))
  }

  const handleMudarQuantidade = (artigoId: string, quantidade: number) => {
    if (quantidade <= 0) {
      handleRemoverDoCarrinho(artigoId)
      return
    }
    setCarrinho((prev) => prev.map(item => item.artigoId === artigoId ? { ...item, quantidade } : item))
  }

  const getTotalCarrinho = () => {
    return carrinho.reduce((total, item) => total + (item.artigo.precoVenda * item.quantidade), 0)
  }

  const handleSolicitarCotacao = async () => {
    if (carrinho.length === 0) return

    try {
      await solicitarCotacao({
        fornecedorId: empresaId,
        itens: carrinho.map(item => ({ artigoId: item.artigoId, quantidade: item.quantidade })),
        observacoes: `Solicitação B2B de ${user?.empresa?.nome || user?.nome}`
      })
      alert('✅ Pedido de cotação enviado com sucesso para o fornecedor!')
      navigate({ to: '/marketplace' })
      setCarrinho([])
    } catch (e: any) {
      alert(`❌ Erro: ${e.message}`)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#1e3a5f] animate-spin" />
      </div>
    )
  }

  if (!empresa) {
    return (
      <div className="p-8 text-center min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-[#0f172a] mb-4">Fornecedor não encontrado</h2>
        <Link to="/marketplace" className="text-[#1e3a5f] hover:underline flex items-center gap-2">
          <ArrowLeft size={16} /> Voltar ao Marketplace
        </Link>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      <Link to="/marketplace" className="inline-flex items-center gap-2 text-[#64748b] hover:text-[#1e3a5f] transition-colors mb-6 font-medium">
        <ArrowLeft size={20} />
        Voltar para Pesquisa
      </Link>

      <div className="bg-white rounded-2xl border border-[#e2e8f0] p-8 mb-8 shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-[#f1f5f9] rounded-2xl flex items-center justify-center shadow-inner">
            <Building2 className="w-10 h-10 text-[#1e3a5f]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-[#0f172a] mb-2">{empresa.nomeFiscal}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-[#64748b]">
              <span className="px-3 py-1 bg-[#dbeafe] text-[#1e40af] rounded-full font-medium">
                {empresa.categoriaMarketplace}
              </span>
              <span>NUIT: <strong>{empresa.nuit}</strong></span>
              <span>•</span>
              <span>{empresa.cidade || 'Moçambique'}</span>
            </div>
            <p className="mt-3 text-[#475569]">{empresa.descricaoCurta}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Catálogo de Produtos */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Pesquisar artigos neste fornecedor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-[#e2e8f0] rounded-xl focus:ring-2 focus:ring-[#1e3a5f] outline-none transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {artigos?.length === 0 ? (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-[#e2e8f0] rounded-2xl bg-white">
                <Package className="w-12 h-12 text-[#94a3b8] mx-auto mb-3" />
                <p className="text-[#64748b]">Nenhum artigo público encontrado.</p>
              </div>
            ) : (
              artigos?.map((artigo: any) => (
                <div key={artigo.id} className="bg-white rounded-xl border border-[#e2e8f0] p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-[#0f172a] text-lg mb-1 line-clamp-2">{artigo.descricao}</h3>
                    <p className="text-sm font-mono text-[#64748b] bg-[#f1f5f9] inline-block px-2 py-0.5 rounded mb-4">
                      {artigo.codigo}
                    </p>
                    <div className="flex items-end justify-between mb-4">
                      <p className="text-2xl font-bold text-[#1e3a5f]">
                        <span className="text-sm text-[#64748b] font-normal mr-1">MZN</span>
                        {(artigo.precoVenda || 0).toLocaleString('pt-MZ')}
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleAdicionarAoCarrinho(artigo)}
                    className="w-full py-2 bg-[#dbeafe] text-[#1e40af] hover:bg-[#1e40af] hover:text-white font-medium rounded-lg transition-colors"
                  >
                    Selecionar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Carrinho de Solicitação */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-md sticky top-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#e2e8f0]">
              <ShoppingCart className="w-6 h-6 text-[#1e3a5f]" />
              <h2 className="text-xl font-bold text-[#0f172a]">Seu Pedido</h2>
            </div>

            {carrinho.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-[#64748b] mb-2">O carrinho está vazio.</p>
                <p className="text-sm text-[#94a3b8]">Selecione itens do catálogo para solicitar cotação.</p>
              </div>
            ) : (
              <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                {carrinho.map(item => (
                  <div key={item.artigoId} className="flex flex-col gap-2 p-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-medium text-[#0f172a] line-clamp-2 pr-2">{item.artigo.descricao}</p>
                      <button onClick={() => handleRemoverDoCarrinho(item.artigoId)} className="text-[#ef4444] hover:bg-[#fee2e2] rounded p-1">×</button>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <div className="flex items-center border border-[#cbd5e1] rounded-lg overflow-hidden bg-white">
                        <button onClick={() => handleMudarQuantidade(item.artigoId, item.quantidade - 1)} className="px-3 py-1 bg-[#f1f5f9] hover:bg-[#e2e8f0] font-bold text-[#475569]">-</button>
                        <span className="px-4 py-1 text-sm font-medium w-12 text-center">{item.quantidade}</span>
                        <button onClick={() => handleMudarQuantidade(item.artigoId, item.quantidade + 1)} className="px-3 py-1 bg-[#f1f5f9] hover:bg-[#e2e8f0] font-bold text-[#475569]">+</button>
                      </div>
                      <p className="font-bold text-[#1e3a5f]">
                        <span className="text-xs font-normal text-[#64748b] mr-1">MZN</span>
                        {((item.artigo.precoVenda || 0) * item.quantidade).toLocaleString('pt-MZ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {carrinho.length > 0 && (
              <div className="border-t border-[#e2e8f0] pt-4">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-bold text-[#0f172a]">Subtotal Previsto</span>
                  <span className="text-xl font-bold text-[#10b981]">MZN {getTotalCarrinho().toLocaleString('pt-MZ')}</span>
                </div>
                
                <button
                  onClick={handleSolicitarCotacao}
                  disabled={isSolicitando}
                  className="w-full py-3.5 bg-[#1e3a5f] hover:bg-blue-800 disabled:bg-[#94a3b8] text-white font-bold rounded-xl transition-all shadow-lg flex justify-center items-center gap-2"
                >
                  {isSolicitando ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Processando...</>
                  ) : (
                    'Submeter Solicitação B2B'
                  )}
                </button>
                <p className="text-xs text-center text-[#64748b] mt-3">
                  Ao submeter, o fornecedor será notificado instantaneamente para gerar a citação oficial.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
