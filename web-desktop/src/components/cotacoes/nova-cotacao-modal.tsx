import { useState } from 'react'
import { X, Search, Building2, Loader2, ArrowRight } from 'lucide-react'
import { useEmpresasB2B } from '@/hooks/use-quote-workflow'
import type { EmpresaB2B } from '@/services/cotacoes.service'

interface NovaCotacaoModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectEmpresa: (empresa: EmpresaB2B) => void
}

export function NovaCotacaoModal({ isOpen, onClose, onSelectEmpresa }: NovaCotacaoModalProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEmpresa, setSelectedEmpresa] = useState<EmpresaB2B | null>(null)
  
  const { data: empresas = [], isLoading } = useEmpresasB2B()

  // Filtrar empresas por NUIT ou Nome
  const empresasFiltradas = empresas.filter((empresa: EmpresaB2B) => {
    const term = searchTerm.toLowerCase()
    return (
      empresa.nuit.toLowerCase().includes(term) ||
      empresa.nomeFiscal.toLowerCase().includes(term) ||
      (empresa.nomeComercial?.toLowerCase().includes(term) ?? false)
    )
  })

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#e2e8f0]">
          <div>
            <h2 className="text-xl font-bold text-[#0f172a]">Nova Cotação B2B</h2>
            <p className="text-sm text-[#64748b] mt-1">
              Busque a empresa cliente por NUIT ou nome
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#f1f5f9] rounded-lg text-[#64748b] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-[#e2e8f0]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={20} />
            <input
              type="text"
              placeholder="Digite o NUIT ou nome da empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50 text-lg"
              autoFocus
            />
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-[#1e3a5f] animate-spin" />
              <span className="ml-3 text-[#64748b]">Carregando empresas...</span>
            </div>
          ) : empresasFiltradas.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 text-[#94a3b8] mx-auto mb-4" />
              <p className="text-[#64748b] mb-2">
                {searchTerm ? 'Nenhuma empresa encontrada' : 'Digite para buscar empresas'}
              </p>
              <p className="text-sm text-[#94a3b8]">
                {searchTerm && 'Tente buscar por outro NUIT ou nome'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-[#64748b] mb-3">
                {empresasFiltradas.length} empresa(s) encontrada(s)
              </p>
              {empresasFiltradas.map((empresa: EmpresaB2B) => (
                <button
                  key={empresa.id}
                  onClick={() => setSelectedEmpresa(empresa)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    selectedEmpresa?.id === empresa.id
                      ? 'border-[#1e3a5f] bg-[#dbeafe]'
                      : 'border-[#e2e8f0] hover:border-[#1e3a5f] hover:bg-[#f8fafc]'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      selectedEmpresa?.id === empresa.id
                        ? 'bg-[#1e3a5f] text-white'
                        : 'bg-[#dbeafe] text-[#1e3a5f]'
                    }`}>
                      <Building2 size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-[#0f172a]">{empresa.nomeFiscal}</h3>
                      {empresa.nomeComercial && empresa.nomeComercial !== empresa.nomeFiscal && (
                        <p className="text-sm text-[#64748b]">{empresa.nomeComercial}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <span className="px-2 py-1 bg-[#f1f5f9] rounded text-[#64748b] font-mono">
                          NUIT: {empresa.nuit}
                        </span>
                        {empresa.email && (
                          <span className="text-[#94a3b8]">{empresa.email}</span>
                        )}
                      </div>
                    </div>
                    {selectedEmpresa?.id === empresa.id && (
                      <div className="w-6 h-6 bg-[#1e3a5f] rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-[#e2e8f0] bg-[#f8fafc] rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-6 py-3 text-[#64748b] hover:text-[#0f172a] font-medium transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              console.log('[DEBUG] Botão Continuar clicado - selectedEmpresa:', selectedEmpresa?.nomeFiscal)
              if (selectedEmpresa) {
                onSelectEmpresa(selectedEmpresa)
              }
            }}
            disabled={!selectedEmpresa}
            className="flex items-center gap-2 px-6 py-3 bg-[#1e3a5f] hover:bg-[#152a45] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
          >
            Continuar
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
