import { Link } from '@tanstack/react-router'
import { Search, Building2, Store } from 'lucide-react'
import { useState } from 'react'
import { useMarketplaceCategorias, useMarketplaceEmpresas } from '@/hooks/use-marketplace'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/marketplace/')({
  component: MarketplacePage,
})

function MarketplacePage() {
  const [search, setSearch] = useState('')
  const [categoriaSel, setCategoriaSel] = useState<string>('')

  const { data: categorias } = useMarketplaceCategorias()
  const { data: empresas, isLoading: isLoadingEmpresas } = useMarketplaceEmpresas({
    categoria: categoriaSel || undefined,
    search: search || undefined,
  })

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0f172a] mb-2 flex items-center gap-3">
            <Store className="w-8 h-8 text-[#1e3a5f]" />
            Marketplace B2B
          </h1>
          <p className="text-[#64748b]">
            E-Procurement. Encontre fornecedores e solicite cotações instantaneamente.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="md:col-span-3 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Pesquisar empresas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-[#e2e8f0] rounded-xl focus:ring-2 focus:ring-[#1e3a5f] outline-none transition-all shadow-sm"
          />
        </div>
        
        <select
          value={categoriaSel}
          onChange={(e) => setCategoriaSel(e.target.value)}
          className="w-full px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl focus:ring-2 focus:ring-[#1e3a5f] outline-none shadow-sm text-[#0f172a]"
        >
          <option value="">Todas as Categorias</option>
          {categorias?.map((cat: string) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {isLoadingEmpresas ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin w-10 h-10 border-4 border-[#1e3a5f] border-t-transparent rounded-full" />
        </div>
      ) : empresas?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-[#cbd5e1]">
          <Building2 className="w-16 h-16 text-[#94a3b8] mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#0f172a] mb-2">Nenhum fornecedor encontrado</h3>
          <p className="text-[#64748b]">Tente ajustar os seus filtros de pesquisa.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {empresas?.map((empresa: any) => (
            <div key={empresa.id} className="bg-white rounded-xl border border-[#e2e8f0] p-6 shadow-sm hover:shadow-md hover:border-[#1e3a5f]/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-[#f1f5f9] rounded-xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-[#1e3a5f]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[#0f172a] truncate" title={empresa.nomeFiscal}>
                      {empresa.nomeFiscal}
                    </h3>
                    <span className="text-xs font-medium px-2 py-1 bg-[#dbeafe] text-[#1e40af] rounded-full">
                      {empresa.categoriaMarketplace || 'Geral'}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-[#64748b] mb-4 line-clamp-2 min-h-[40px]">
                  {empresa.descricaoCurta || 'Fornecedor autorizado no Ecossistema B2B.'}
                </p>
                
                <div className="text-xs text-[#94a3b8] space-y-1 mb-6">
                  <p>NUIT: <span className="text-[#64748b] font-medium">{empresa.nuit}</span></p>
                  <p>Sede: <span className="text-[#64748b] font-medium">{empresa.cidade || 'Moçambique'}</span></p>
                </div>
              </div>
              
              <Link
                to="/marketplace/$empresaId"
                params={{ empresaId: empresa.id }}
                className="w-full text-center py-2.5 bg-[#f8fafc] text-[#1e3a5f] font-medium rounded-lg border border-[#e2e8f0] hover:bg-[#1e3a5f] hover:text-white hover:border-[#1e3a5f] transition-all block"
              >
                Ver Catálogo & Pedir Cotação
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
