import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Search, Building2, Clock, ArrowRight, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { api } from '@/lib/api'

export const Route = createFileRoute('/quotes')({
  component: QuotesPage,
})

interface Empresa {
  id: string
  nuit: string
  nomeFiscal: string
  nomeComercial?: string
  email?: string
}

interface CotacaoRecente {
  id: string
  numero: string
  clienteId: string
  total: number
  estado: string
  createdAt: string
  cliente?: {
    id: string
    nomeFiscal: string
    nuit: string
  }
}

function QuotesPage() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [empresas, setEmpresas] = useState<Empresa[]>([])
  const [recentes, setRecentes] = useState<CotacaoRecente[]>([])

  const [buscando, setBuscando] = useState(false)

  // Carregar empresas recentemente cotadas
  useEffect(() => {
    const loadRecentes = async () => {
      try {
        const { data } = await api.get('/cotacoes/enviadas', { params: { limit: 5 } })
        setRecentes(data.data || [])
      } catch (e) {
        console.error('Erro ao carregar recentes:', e)
      }
    }
    loadRecentes()
  }, [])

  // Buscar empresas por NUIT ou nome
  useEffect(() => {
    if (searchTerm.length < 2) {
      setEmpresas([])
      return
    }

    const timeout = setTimeout(async () => {
      setBuscando(true)
      try {
        const { data } = await api.get('/empresas/b2b/disponiveis', {
          params: { search: searchTerm }
        })
        setEmpresas(data || [])
      } catch (e) {
        console.error('Erro ao buscar empresas:', e)
      } finally {
        setBuscando(false)
      }
    }, 300)

    return () => clearTimeout(timeout)
  }, [searchTerm])

  const selecionarEmpresa = (empresa: Empresa) => {
    navigate({ 
      to: '/quotes/new',
      search: { 
        empresaId: empresa.id, 
        nome: empresa.nomeFiscal,
        nuit: empresa.nuit 
      }
    })
  }

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-MZ', {
      day: '2-digit',
      month: 'short'
    })
  }

  const getStatusColor = (estado: string) => {
    const cores: Record<string, string> = {
      'RASCUNHO': 'bg-gray-100 text-gray-600',
      'ENVIADA': 'bg-blue-100 text-blue-600',
      'ACEITE': 'bg-green-100 text-green-600',
      'REJEITADA': 'bg-red-100 text-red-600',
      'CONVERTIDA': 'bg-purple-100 text-purple-600'
    }
    return cores[estado] || 'bg-gray-100 text-gray-600'
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#0f172a]">Cotações B2B</h1>
          <p className="text-[#64748b] mt-1">Crie e gerencie cotações entre empresas</p>
        </div>
      </div>

      {/* Busca de Empresas */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-6 mb-6">
        <h2 className="text-lg font-semibold text-[#0f172a] mb-4 flex items-center gap-2">
          <Search size={20} className="text-[#1e3a5f]" />
          Buscar Empresa Cliente
        </h2>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={20} />
          <input
            type="text"
            placeholder="Digite NUIT (9 dígitos) ou nome da empresa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 text-lg"
            autoFocus
          />
          {buscando && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1e3a5f] animate-spin" size={20} />
          )}
        </div>

        {/* Resultados da Busca */}
        {searchTerm.length >= 2 && (
          <div className="mt-4 space-y-2">
            {buscando ? (
              <div className="text-center py-4 text-[#64748b]">Buscando...</div>
            ) : empresas.length > 0 ? (
              <>
                <p className="text-sm text-[#64748b] mb-2">{empresas.length} empresa(s) encontrada(s)</p>
                {empresas.map((empresa) => (
                  <button
                    key={empresa.id}
                    onClick={() => selecionarEmpresa(empresa)}
                    className="w-full p-4 bg-[#f8fafc] hover:bg-[#dbeafe] border border-[#e2e8f0] hover:border-[#1e3a5f] rounded-xl transition-all text-left group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <Building2 size={24} className="text-[#1e3a5f]" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-[#0f172a] group-hover:text-[#1e3a5f]">
                          {empresa.nomeFiscal}
                        </h3>
                        <p className="text-sm text-[#64748b]">
                          NUIT: {empresa.nuit}
                          {empresa.nomeComercial && empresa.nomeComercial !== empresa.nomeFiscal && (
                            <span className="ml-2">• {empresa.nomeComercial}</span>
                          )}
                        </p>
                      </div>
                      <ArrowRight size={20} className="text-[#94a3b8] group-hover:text-[#1e3a5f]" />
                    </div>
                  </button>
                ))}
              </>
            ) : (
              <div className="text-center py-6 text-[#64748b]">
                Nenhuma empresa encontrada para "{searchTerm}"
              </div>
            )}
          </div>
        )}
      </div>

      {/* Empresas Recentemente Cotadas */}
      {recentes.length > 0 && (
        <div className="bg-white rounded-xl border border-[#e2e8f0] p-6 mb-6">
          <h2 className="text-lg font-semibold text-[#0f172a] mb-4 flex items-center gap-2">
            <Clock size={20} className="text-[#1e3a5f]" />
            Empresas Recentemente Cotadas
          </h2>
          
          <div className="space-y-2">
            {recentes.map((cotacao) => (
              <button
                key={cotacao.id}
                onClick={() => selecionarEmpresa({
                  id: cotacao.clienteId,
                  nuit: cotacao.cliente?.nuit || '',
                  nomeFiscal: cotacao.cliente?.nomeFiscal || 'Empresa'
                })}
                className="w-full p-4 bg-[#f8fafc] hover:bg-[#dbeafe] border border-[#e2e8f0] hover:border-[#1e3a5f] rounded-xl transition-all text-left group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <Building2 size={24} className="text-[#1e3a5f]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-[#0f172a] group-hover:text-[#1e3a5f]">
                      {cotacao.cliente?.nomeFiscal || 'Empresa'}
                    </h3>
                    <p className="text-sm text-[#64748b]">
                      {cotacao.cliente?.nuit ? `NUIT: ${cotacao.cliente.nuit} • ` : ''}Cotação: {cotacao.numero}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(cotacao.estado)}`}>
                      {cotacao.estado}
                    </span>
                    <p className="text-xs text-[#94a3b8] mt-1">
                      {formatarData(cotacao.createdAt)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#dbeafe] rounded-xl p-5">
          <p className="text-sm text-[#64748b] mb-1">Total Cotações</p>
          <p className="text-2xl font-bold text-[#1e3a5f]">{recentes.length}</p>
        </div>
        <div className="bg-[#dbeafe] rounded-xl p-5">
          <p className="text-sm text-[#64748b] mb-1">Enviadas</p>
          <p className="text-2xl font-bold text-[#1e3a5f]">
            {recentes.filter(c => c.estado === 'ENVIADA').length}
          </p>
        </div>
        <div className="bg-[#d1fae5] rounded-xl p-5">
          <p className="text-sm text-[#64748b] mb-1">Aceites</p>
          <p className="text-2xl font-bold text-[#10b981]">
            {recentes.filter(c => c.estado === 'ACEITE').length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-[#e2e8f0]">
          <p className="text-sm text-[#64748b] mb-1">Valor Total</p>
          <p className="text-2xl font-bold text-[#0f172a]">
            MZN {recentes.reduce((acc, c) => acc + (Number(c.total) || 0), 0).toLocaleString('pt-MZ')}
          </p>
        </div>
      </div>
    </div>
  )
}
