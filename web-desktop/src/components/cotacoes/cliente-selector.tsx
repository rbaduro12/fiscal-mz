import { useState, useMemo } from 'react'
import { Search, User, X, Building2 } from 'lucide-react'
import type { Entidade } from '@/types'

interface ClienteSelectorProps {
  clientes: Entidade[]
  clienteSelecionado?: Entidade | null
  onSelect: (cliente: Entidade) => void
  onClear: () => void
  disabled?: boolean
}

export function ClienteSelector({
  clientes,
  clienteSelecionado,
  onSelect,
  onClear,
  disabled,
}: ClienteSelectorProps) {
  const [busca, setBusca] = useState('')
  const [mostrarLista, setMostrarLista] = useState(false)

  const clientesFiltrados = useMemo(() => {
    if (!busca) return clientes.slice(0, 10)
    return clientes
      .filter(
        (c) =>
          c.nome.toLowerCase().includes(busca.toLowerCase()) ||
          c.nuit?.includes(busca)
      )
      .slice(0, 10)
  }, [clientes, busca])

  if (clienteSelecionado) {
    return (
      <div className="p-4 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#1e3a5f]/10 rounded-full flex items-center justify-center">
              <Building2 size={24} className="text-[#1e3a5f]" />
            </div>
            <div>
              <p className="font-semibold text-[#0f172a]">{clienteSelecionado.nome}</p>
              <p className="text-sm text-[#64748b]">NUIT: {clienteSelecionado.nuit}</p>
              {clienteSelecionado.email && (
                <p className="text-sm text-[#64748b]">{clienteSelecionado.email}</p>
              )}
            </div>
          </div>
          {!disabled && (
            <button
              onClick={onClear}
              className="p-2 hover:bg-[#fee2e2] rounded-lg text-[#991b1b] transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" size={20} />
        <input
          type="text"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value)
            setMostrarLista(true)
          }}
          onFocus={() => setMostrarLista(true)}
          placeholder="Buscar cliente por nome ou NUIT..."
          disabled={disabled}
          className="w-full pl-10 pr-4 py-3 bg-white border border-[#e2e8f0] rounded-lg text-[#0f172a] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 disabled:opacity-50"
        />
      </div>

      {mostrarLista && clientesFiltrados.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-[#e2e8f0] rounded-lg shadow-sm max-h-64 overflow-auto">
          {clientesFiltrados.map((cliente) => (
            <button
              key={cliente.id}
              onClick={() => {
                onSelect(cliente)
                setBusca('')
                setMostrarLista(false)
              }}
              className="w-full px-4 py-3 text-left hover:bg-[#f8fafc] border-b border-[#e2e8f0] last:border-0 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#1e3a5f]/10 rounded-full flex items-center justify-center">
                  <User size={16} className="text-[#1e3a5f]" />
                </div>
                <div>
                  <p className="font-medium text-[#0f172a]">{cliente.nome}</p>
                  <p className="text-sm text-[#64748b]">NUIT: {cliente.nuit}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {busca && clientesFiltrados.length === 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-[#e2e8f0] rounded-lg shadow-sm p-4 text-center">
          <p className="text-[#64748b]">Nenhum cliente encontrado.</p>
        </div>
      )}

      {/* Overlay para fechar ao clicar fora */}
      {mostrarLista && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setMostrarLista(false)}
        />
      )}
    </div>
  )
}
