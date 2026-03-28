import { createFileRoute, Link } from '@tanstack/react-router'
import { FileText, Download, Calendar, TrendingUp, DollarSign, Package, Users, Loader2 } from 'lucide-react'
import { FiscalCard } from '@/components/ui/fiscal-card'
import { useDashboardFaturacao, useDashboardResumo } from '@/hooks/use-dashboard'
import { useDeclaracoesIVA } from '@/hooks/use-fiscal'
import { useState } from 'react'

export const Route = createFileRoute('/reports')({
  component: ReportsPage,
})

function ReportsPage() {
  const [periodo, setPeriodo] = useState<'7d' | '30d' | '90d' | '1y'>('30d')
  const [ano, setAno] = useState(new Date().getFullYear())
  
  const { data: faturacaoData, isLoading: isLoadingFaturacao } = useDashboardFaturacao(periodo)
  const { data: resumoData, isLoading: isLoadingResumo } = useDashboardResumo()
  const { data: declaracoesData, isLoading: isLoadingDeclaracoes } = useDeclaracoesIVA({ ano })
  
  const isLoading = isLoadingFaturacao || isLoadingResumo || isLoadingDeclaracoes
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-[#1e3a5f] animate-spin" />
          <p className="text-[#64748b]">Carregando relatórios...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#0f172a]">Relatórios</h1>
          <p className="text-[#64748b] mt-1">Análise e relatórios gerenciais</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as any)}
            className="px-4 py-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/50"
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
            <option value="90d">Últimos 90 dias</option>
            <option value="1y">Último ano</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-lg transition-colors">
            <Download size={18} />
            Exportar
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <FiscalCard className="bg-gradient-to-br from-[#1e3a5f]/10 to-[#1e3a5f]/5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#1e3a5f]/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-[#1e3a5f]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0f172a]">
                MZN {resumoData?.totalVendasMes?.toLocaleString('pt-MZ') || 0}
              </p>
              <p className="text-sm text-[#64748b]">Vendas do Mês</p>
            </div>
          </div>
        </FiscalCard>

        <FiscalCard className="bg-gradient-to-br from-[#10b981]/10 to-[#10b981]/5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#10b981]/10 rounded-lg">
              <TrendingUp className="w-6 h-6 text-[#065f46]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0f172a]">
                MZN {resumoData?.totalRecebido?.toLocaleString('pt-MZ') || 0}
              </p>
              <p className="text-sm text-[#64748b]">Total Recebido</p>
            </div>
          </div>
        </FiscalCard>

        <FiscalCard className="bg-gradient-to-br from-[#f59e0b]/10 to-[#f59e0b]/5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#f59e0b]/10 rounded-lg">
              <Package className="w-6 h-6 text-[#92400e]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0f172a]">
                {resumoData?.cotacoesPendentes || 0}
              </p>
              <p className="text-sm text-[#64748b]">Cotações Pendentes</p>
            </div>
          </div>
        </FiscalCard>

        <FiscalCard className="bg-gradient-to-br from-[#0f172a]/10 to-[#0f172a]/5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#f1f5f9] rounded-lg">
              <Users className="w-6 h-6 text-[#0f172a]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0f172a]">
                {resumoData?.totalFaturas || 0}
              </p>
              <p className="text-sm text-[#64748b]">Faturas Emitidas</p>
            </div>
          </div>
        </FiscalCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Faturação */}
        <FiscalCard>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#0f172a]">Faturação</h2>
            <TrendingUp className="text-[#065f46]" size={20} />
          </div>
          
          <div className="space-y-4">
            {faturacaoData?.labels?.map((label: string, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-[#f1f5f9]/30 rounded-lg">
                <span className="text-[#64748b]">{label}</span>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-mono text-[#0f172a]">
                      MZN {faturacaoData.faturado?.[index]?.toLocaleString('pt-MZ')}
                    </p>
                    <p className="text-xs text-[#065f46]">
                      Recebido: MZN {faturacaoData.recebido?.[index]?.toLocaleString('pt-MZ')}
                    </p>
                  </div>
                </div>
              </div>
            )) || (
              <div className="text-center py-8 text-[#64748b]">
                <p>Sem dados de faturação para o período selecionado</p>
              </div>
            )}
          </div>
        </FiscalCard>

        {/* Declarações IVA */}
        <FiscalCard>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#0f172a]">Declarações de IVA</h2>
            <select
              value={ano}
              onChange={(e) => setAno(Number(e.target.value))}
              className="px-3 py-1 bg-[#f8fafc] border border-[#e2e8f0] rounded text-[#0f172a] text-sm"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
            </select>
          </div>
          
          <div className="space-y-3">
            {declaracoesData?.slice(0, 6).map((declaracao: any) => {
              const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
              return (
                <div key={declaracao.id} className="flex items-center justify-between p-3 bg-[#f1f5f9]/30 rounded-lg">
                  <div>
                    <p className="font-medium text-[#0f172a]">
                      {meses[declaracao.periodoMes - 1]}/{declaracao.periodoAno}
                    </p>
                    <p className="text-xs text-[#64748b]">
                      IVA a pagar: MZN {declaracao.q6IvaAPagar?.toLocaleString('pt-MZ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      declaracao.estado === 'SUBMETIDA' 
                        ? 'bg-[#10b981]/10 text-[#065f46]'
                        : declaracao.estado === 'RASCUNHO'
                        ? 'bg-[#f59e0b]/10 text-[#92400e]'
                        : 'bg-[#f1f5f9] text-[#0f172a]'
                    }`}>
                      {declaracao.estado}
                    </span>
                  </div>
                </div>
              )
            }) || (
              <div className="text-center py-8 text-[#64748b]">
                <p>Sem declarações para o ano selecionado</p>
                <Link to="/fiscal" className="text-[#1e3a5f] hover:underline text-sm">
                  Gerar primeira declaração
                </Link>
              </div>
            )}
          </div>
          
          <Link
            to="/fiscal"
            className="mt-4 flex items-center justify-center gap-2 w-full py-3 border border-[#e2e8f0] hover:border-[#1e3a5f] text-[#64748b] hover:text-[#1e3a5f] rounded-lg transition-colors"
          >
            <FileText size={18} />
            Ver todas as declarações
          </Link>
        </FiscalCard>

        {/* Relatórios Disponíveis */}
        <FiscalCard>
          <h2 className="text-lg font-semibold mb-4 text-[#0f172a]">Relatórios Disponíveis</h2>
          <div className="space-y-3">
            <ReportItem
              icon={<FileText className="text-[#1e3a5f]" />}
              title="Relatório de Vendas"
              description="Vendas por período, cliente e produto"
              format="PDF, Excel"
            />
            <ReportItem
              icon={<TrendingUp className="text-[#065f46]" />}
              title="Análise de Stock"
              description="Movimentação e níveis de stock"
              format="PDF, Excel"
            />
            <ReportItem
              icon={<DollarSign className="text-[#1e3a5f]" />}
              title="Contas a Receber"
              description="Faturas pendentes e inadimplência"
              format="PDF"
            />
            <ReportItem
              icon={<Calendar className="text-[#0f172a]" />}
              title="Mapa de IVA"
              description="Resumo de IVA por período"
              format="PDF, XML"
            />
          </div>
        </FiscalCard>

        {/* Dicas */}
        <FiscalCard className="bg-[#10b981]/5">
          <h2 className="text-lg font-semibold mb-4 text-[#0f172a]">Dicas Fiscais</h2>
          <div className="space-y-3 text-sm text-[#64748b]">
            <p className="flex items-start gap-2">
              <span className="text-[#065f46]">•</span>
              Submeta a declaração de IVA até o dia 20 de cada mês
            </p>
            <p className="flex items-start gap-2">
              <span className="text-[#065f46]">•</span>
              Guarde todos os documentos fiscais por pelo menos 5 anos
            </p>
            <p className="flex items-start gap-2">
              <span className="text-[#065f46]">•</span>
              Verifique se o NUIT dos seus clientes está correto antes de emitir faturas
            </p>
            <p className="flex items-start gap-2">
              <span className="text-[#065f46]">•</span>
              A taxa de IVA normal é de 16% conforme Lei 10/2025
            </p>
          </div>
        </FiscalCard>
      </div>
    </div>
  )
}

function ReportItem({ icon, title, description, format }: { 
  icon: React.ReactNode
  title: string
  description: string
  format: string
}) {
  return (
    <div className="flex items-center gap-4 p-3 bg-[#f1f5f9]/30 rounded-lg hover:bg-[#f1f5f9]/50 transition-colors cursor-pointer">
      <div className="p-2 bg-white rounded-lg">{icon}</div>
      <div className="flex-1">
        <p className="font-medium text-[#0f172a]">{title}</p>
        <p className="text-sm text-[#64748b]">{description}</p>
      </div>
      <div className="text-right">
        <p className="text-xs text-[#94a3b8]">{format}</p>
        <button className="text-sm text-[#1e3a5f] hover:underline">
          Gerar
        </button>
      </div>
    </div>
  )
}
