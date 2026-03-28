import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { 
  DollarSign, FileText, CheckCircle, Clock, 
  AlertCircle, ArrowRight, Plus, Download,
  CreditCard, Receipt, Package, Eye, ChevronRight,
  Loader2, TrendingUp, AlertTriangle
} from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import { useDashboard } from '@/hooks/use-dashboard'
import { useCotacoes, useProformas, useFaturas } from '@/hooks/use-documentos'


export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { resumo, isLoading, isError } = useDashboard('30d')
  
  // Buscar dados recentes
  const { data: cotacoesRecentes } = useCotacoes({ limit: 5 })
  const { data: proformasRecentes } = useProformas({ limit: 5 })
  const { data: faturasRecentes } = useFaturas({ limit: 5 })

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { bg: string; text: string; label: string; icon: any }> = {
      'ACEITE': { 
        bg: 'bg-[#d1fae5]', 
        text: 'text-[#065f46]', 
        label: 'Aceite',
        icon: CheckCircle
      },
      'EMITIDA': { 
        bg: 'bg-[#fef3c7]', 
        text: 'text-[#92400e]', 
        label: 'Emitida',
        icon: Clock
      },
      'RASCUNHO': { 
        bg: 'bg-[#f1f5f9]', 
        text: 'text-[#64748b]', 
        label: 'Rascunho',
        icon: FileText
      },
      'PENDENTE': { 
        bg: 'bg-[#dbeafe]', 
        text: 'text-[#1e40af]', 
        label: 'Pendente',
        icon: AlertCircle
      },
      'PAGA': { 
        bg: 'bg-[#d1fae5]', 
        text: 'text-[#065f46]', 
        label: 'Paga',
        icon: CheckCircle
      },
      'PROCESSADA': { 
        bg: 'bg-[#f1f5f9]', 
        text: 'text-[#0f172a]', 
        label: 'Processada',
        icon: CheckCircle
      },
      'REJEITADA': { 
        bg: 'bg-[#fee2e2]', 
        text: 'text-[#991b1b]', 
        label: 'Rejeitada',
        icon: AlertTriangle
      },
    }
    return configs[status] || configs['PENDENTE']
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-[#1e3a5f] animate-spin" />
          <p className="text-[#64748b]">Carregando dashboard...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#0f172a] mb-2">Erro ao carregar dashboard</h2>
          <p className="text-[#64748b] mb-4">Não foi possível carregar os dados do dashboard.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#1e3a5f] text-white rounded-xl hover:bg-[#152a45] transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto bg-[#f8fafc] min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="px-3 py-1 bg-[#dbeafe] text-[#1e40af] text-sm font-medium rounded-full">
            {new Date().toLocaleDateString('pt-MZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
        <h1 className="text-4xl font-bold text-[#0f172a] mb-2">
          Olá, {user?.nome?.split(' ')[0]}! 👋
        </h1>
        <p className="text-[#64748b]">
          Bem-vindo ao seu portal. Aqui está o resumo das suas atividades.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <button
          onClick={() => navigate({ to: '/quotes/new' })}
          className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm border border-[#e2e8f0] hover:shadow-md hover:border-[#1e3a5f] transition-all group cursor-pointer text-left w-full"
        >
          <div className="w-10 h-10 bg-[#dbeafe] rounded-lg flex items-center justify-center group-hover:bg-[#1e3a5f] transition-colors">
            <Plus className="w-5 h-5 text-[#1e3a5f] group-hover:text-white" />
          </div>
          <div>
            <p className="font-medium text-[#0f172a]">Nova Cotação</p>
            <p className="text-xs text-[#64748b]">Criar orçamento</p>
          </div>
        </button>

        <Link
          to="/my-payments"
          className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm border border-[#e2e8f0] hover:shadow-md hover:border-[#10b981] transition-all group"
        >
          <div className="w-10 h-10 bg-[#d1fae5] rounded-lg flex items-center justify-center group-hover:bg-[#10b981] transition-colors">
            <CreditCard className="w-5 h-5 text-[#065f46] group-hover:text-white" />
          </div>
          <div>
            <p className="font-medium text-[#0f172a]">Efetuar Pagamento</p>
            <p className="text-xs text-[#64748b]">Pagar faturas</p>
          </div>
        </Link>

        <Link
          to="/my-documents"
          className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm border border-[#e2e8f0] hover:shadow-md hover:border-[#f59e0b] transition-all group"
        >
          <div className="w-10 h-10 bg-[#fef3c7] rounded-lg flex items-center justify-center group-hover:bg-[#f59e0b] transition-colors">
            <Download className="w-5 h-5 text-[#92400e] group-hover:text-white" />
          </div>
          <div>
            <p className="font-medium text-[#0f172a]">Documentos</p>
            <p className="text-xs text-[#64748b]">Baixar faturas</p>
          </div>
        </Link>

        <Link
          to="/profile"
          className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm border border-[#e2e8f0] hover:shadow-md hover:border-[#0f172a] transition-all group"
        >
          <div className="w-10 h-10 bg-[#f1f5f9] rounded-lg flex items-center justify-center group-hover:bg-[#0f172a] transition-colors">
            <FileText className="w-5 h-5 text-[#0f172a] group-hover:text-white" />
          </div>
          <div>
            <p className="font-medium text-[#0f172a]">Meu Perfil</p>
            <p className="text-xs text-[#64748b]">Dados da empresa</p>
          </div>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Vendas (Mês)"
          value={`MZN ${(resumo?.totalVendasMes || 0).toLocaleString('pt-MZ')}`}
          change="+15% vs mês anterior"
          trend="up"
          icon={<DollarSign className="w-6 h-6" />}
          color="primary"
        />
        <StatCard
          title="A Receber"
          value={`MZN ${(resumo?.totalPendente || 0).toLocaleString('pt-MZ')}`}
          change={`${resumo?.proformasVencendo || 0} proformas`}
          trend="neutral"
          icon={<Clock className="w-6 h-6" />}
          color="warning"
        />
        <StatCard
          title="Cotações Ativas"
          value={(resumo?.cotacoesPendentes || 0).toString()}
          change="Pendentes"
          trend="up"
          icon={<FileText className="w-6 h-6" />}
          color="success"
        />
        <StatCard
          title="Total Recebido"
          value={`MZN ${(resumo?.totalRecebido || 0).toLocaleString('pt-MZ')}`}
          change="Este mês"
          trend="up"
          icon={<Receipt className="w-6 h-6" />}
          color="dark"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - Cotações Recentes */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#0f172a]">
                  Cotações Recentes
                </h2>
                <p className="text-sm text-[#64748b] mt-1">
                  Últimas cotações emitidas
                </p>
              </div>
              <Link
                to="/quotes"
                className="flex items-center gap-2 text-[#1e3a5f] hover:text-[#152a45] font-medium text-sm transition-colors"
              >
                Ver todas
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {cotacoesRecentes?.length === 0 ? (
                <div className="text-center py-8 text-[#64748b]">
                  <FileText className="w-12 h-12 mx-auto mb-3 text-[#94a3b8]" />
                  <p>Nenhuma cotação encontrada</p>
                </div>
              ) : (
                cotacoesRecentes?.map((cotacao: any) => {
                  const statusConfig = getStatusConfig(cotacao.estado)
                  
                  return (
                    <div 
                      key={cotacao.id}
                      className="p-4 border border-[#e2e8f0] rounded-xl hover:shadow-sm transition-shadow bg-[#f8fafc]"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${statusConfig.bg}`}>
                            <Package className={`w-5 h-5 ${statusConfig.text}`} />
                          </div>
                          <div>
                            <p className="font-mono text-sm text-[#1e3a5f]">{cotacao.numeroCompleto}</p>
                            <p className="font-medium text-[#0f172a]">{cotacao.entidade?.nome || 'Cliente'}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                          {statusConfig.label}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between pl-12">
                        <div className="flex items-center gap-4 text-sm text-[#64748b]">
                          <span>Validade: {cotacao.dataValidade ? new Date(cotacao.dataValidade).toLocaleDateString('pt-MZ') : 'N/A'}</span>
                          <span>•</span>
                          <span>{cotacao.linhas?.length || 0} item(s)</span>
                        </div>
                        <p className="font-mono font-semibold text-[#0f172a]">
                          MZN {(cotacao.totalPagar || 0).toLocaleString('pt-MZ')}
                        </p>
                      </div>

                      {/* Actions based on status */}
                      <div className="flex items-center justify-end gap-3 mt-4 pl-12">
                        <a
                          href={`/quotes/${cotacao.id}`}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-[#64748b] hover:text-[#0f172a] hover:bg-[#f1f5f9] rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Ver detalhes
                        </a>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <button
              onClick={() => navigate({ to: '/quotes/new' })}
              className="flex items-center justify-center gap-2 w-full mt-6 py-3 border-2 border-dashed border-[#e2e8f0] hover:border-[#1e3a5f] text-[#64748b] hover:text-[#1e3a5f] rounded-xl font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              Criar nova cotação
            </button>
          </div>

          {/* Faturas Recentes */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#0f172a]">
                  Faturas Recentes
                </h2>
                <p className="text-sm text-[#64748b] mt-1">
                  Últimas faturas emitidas
                </p>
              </div>
              <Link
                to="/fiscal"
                className="flex items-center gap-2 text-[#1e3a5f] hover:text-[#152a45] font-medium text-sm transition-colors"
              >
                Ver todas
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e2e8f0]">
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#94a3b8]">Documento</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#94a3b8]">Cliente</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#94a3b8]">Data</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-[#94a3b8]">Valor</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-[#94a3b8]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {faturasRecentes?.map((fatura: any) => {
                    const statusConfig = getStatusConfig(fatura.estado)
                    
                    return (
                      <tr key={fatura.id} className="border-b border-[#e2e8f0]/50 hover:bg-[#f8fafc] transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-[#dbeafe]">
                              <Receipt className="w-4 h-4 text-[#1e3a5f]" />
                            </div>
                            <div>
                              <p className="font-mono text-sm text-[#0f172a]">{fatura.numeroCompleto}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm text-[#64748b]">
                          {fatura.entidade?.nome || 'N/A'}
                        </td>
                        <td className="py-4 px-4 text-sm text-[#64748b]">
                          {new Date(fatura.dataEmissao).toLocaleDateString('pt-MZ')}
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-[#0f172a]">
                          MZN {(fatura.totalPagar || 0).toLocaleString('pt-MZ')}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                            {statusConfig.label}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Company Info Card */}
          <div className="bg-gradient-to-br from-[#1e3a5f] to-[#0f172a] rounded-xl p-6 text-white">
            <h3 className="font-bold text-lg mb-4">Dados da Empresa</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-white/60">Nome</p>
                <p className="font-medium">{user?.empresa?.nome || user?.nome || 'Não informado'}</p>
              </div>
              <div>
                <p className="text-white/60">NUIT</p>
                <p className="font-medium">{user?.empresa?.nuit || 'Não informado'}</p>
              </div>
              <div>
                <p className="text-white/60">Email</p>
                <p className="font-medium">{user?.email}</p>
              </div>
              <div>
                <p className="text-white/60">Telefone</p>
                <p className="font-medium">{user?.telefone || user?.empresa?.telefone || 'Não informado'}</p>
              </div>
            </div>
            <Link
              to="/profile"
              className="flex items-center justify-center gap-2 w-full mt-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-medium transition-colors"
            >
              Editar dados
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Proformas Pendentes */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e2e8f0]">
            <h3 className="font-bold text-lg text-[#0f172a] mb-4">
              Proformas Pendentes
            </h3>
            <div className="space-y-3">
              {proformasRecentes?.filter((p: any) => p.estado === 'EMITIDA').slice(0, 3).map((proforma: any) => (
                <div key={proforma.id} className="p-3 bg-[#f8fafc] rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-[#0f172a]">{proforma.numeroCompleto}</p>
                    <p className="font-mono font-semibold text-[#1e3a5f]">
                      MZN {(proforma.totalPagar || 0).toLocaleString('pt-MZ')}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#64748b]">{proforma.entidade?.nome || 'Cliente'}</p>
                    <a
                      href={`/proformas/${proforma.id}`}
                      className="text-xs text-[#1e3a5f] hover:text-[#152a45] font-medium"
                    >
                      Ver →
                    </a>
                  </div>
                </div>
              ))}
              
              {(!proformasRecentes || proformasRecentes.filter((p: any) => p.estado === 'EMITIDA').length === 0) && (
                <div className="text-center py-6">
                  <CheckCircle className="w-12 h-12 text-[#10b981] mx-auto mb-2" />
                  <p className="text-[#64748b]">Nenhuma proforma pendente!</p>
                </div>
              )}
            </div>
          </div>

          {/* Suporte */}
          <div className="bg-[#d1fae5] rounded-xl p-6 border border-[#10b981]/20">
            <h3 className="font-bold text-lg text-[#0f172a] mb-2">
              Precisa de ajuda?
            </h3>
            <p className="text-sm text-[#64748b] mb-4">
              Nossa equipe está disponível para auxiliar você.
            </p>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-[#0f172a]">
                <span className="w-2 h-2 bg-[#10b981] rounded-full" />
                suporte@fiscal.mz
              </p>
              <p className="flex items-center gap-2 text-[#0f172a]">
                <span className="w-2 h-2 bg-[#10b981] rounded-full" />
                +258 84 000 0001
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Componente StatCard
function StatCard({ title, value, change, trend, icon, color }: {
  title: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
  icon: React.ReactNode
  color: 'primary' | 'success' | 'warning' | 'dark'
}) {
  const colorClasses = {
    primary: 'bg-[#dbeafe] text-[#1e3a5f]',
    success: 'bg-[#d1fae5] text-[#065f46]',
    warning: 'bg-[#fef3c7] text-[#92400e]',
    dark: 'bg-[#f1f5f9] text-[#0f172a]',
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e2e8f0] hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          {icon}
        </div>
        {trend === 'up' && <TrendingUp className="w-5 h-5 text-[#10b981]" />}
      </div>
      <p className="text-[#94a3b8] text-sm mb-1">{title}</p>
      <p className="text-2xl font-bold text-[#0f172a] mb-1">{value}</p>
      <p className={`text-sm ${trend === 'up' ? 'text-[#10b981]' : 'text-[#64748b]'}`}>{change}</p>
    </div>
  )
}
