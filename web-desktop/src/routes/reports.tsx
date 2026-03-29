import { createFileRoute, Link } from '@tanstack/react-router'
import { 
  FileText, Download, TrendingUp, DollarSign, Package, Users, 
  Loader2, CalendarDays, ChevronRight, X, Clock, ArrowRight, ArrowLeft
} from 'lucide-react'
import { FiscalCard } from '@/components/ui/fiscal-card'
import { useDashboardFaturacao, useDashboardResumo } from '@/hooks/use-dashboard'
import { useDeclaracoesIVA } from '@/hooks/use-fiscal'
import { usePaymentHistory } from '@/hooks/use-payment'
import { useState, useMemo } from 'react'

export const Route = createFileRoute('/reports')({
  component: ReportsPage,
})

function ReportsPage() {
  const [periodo, setPeriodo] = useState<'7d' | '30d' | '90d' | '1y'>('30d')
  const [ano, setAno] = useState(new Date().getFullYear())
  
  // Pastas do Tempo Modal State
  const [showTimeline, setShowTimeline] = useState(false)
  
  const { data: faturacaoData, isLoading: isLoadingFaturacao } = useDashboardFaturacao(periodo)
  const { data: resumoData, isLoading: isLoadingResumo } = useDashboardResumo()
  const { data: declaracoesData, isLoading: isLoadingDeclaracoes } = useDeclaracoesIVA({ ano })
  
  // Fetch historico para a timeline
  const { data: historicoPagamentos, isLoading: isLoadingHistorico } = usePaymentHistory(1, 100)
  
  const isLoading = isLoadingFaturacao || isLoadingResumo || isLoadingDeclaracoes || isLoadingHistorico
  
  // Agrupar Pagamentos para a Timeline: Ano > Mes > Dia
  const timelineData = useMemo(() => {
    if (!historicoPagamentos?.data?.items) return {}
    
    const agrupado: any = {}
    
    historicoPagamentos.data.items.forEach((p: any) => {
      const dt = new Date(p.createdAt)
      const yr = dt.getFullYear()
      const mo = dt.toLocaleString('pt-MZ', { month: 'long' })
      const dy = dt.getDate()
      
      if (!agrupado[yr]) agrupado[yr] = {}
      if (!agrupado[yr][mo]) agrupado[yr][mo] = {}
      if (!agrupado[yr][mo][dy]) agrupado[yr][mo][dy] = []
      
      agrupado[yr][mo][dy].push(p)
    })
    
    return agrupado
  }, [historicoPagamentos])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[11px]">Gerando Matriz Analítica...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Centro de Relatórios</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Análises detalhadas e extrações SAF-T da sua empresa.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as any)}
            className="px-4 py-3 bg-white border border-slate-200 shadow-sm rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold"
          >
            <option value="7d">Última Semana</option>
            <option value="30d">Último Mês</option>
            <option value="90d">Trimestre Atual</option>
            <option value="1y">Ano Fiscal Ativo</option>
          </select>
          <button className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all shadow-md shadow-blue-600/20 text-sm font-bold tracking-wide">
            <Download size={18} />
            Exportar XLS
          </button>
        </div>
      </div>

      {/* Hero Banner - Pastas do Tempo */}
      <div 
        onClick={() => setShowTimeline(true)}
        className="relative mb-10 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-8 md:p-10 overflow-hidden cursor-pointer group shadow-2xl transition-transform hover:-translate-y-1"
      >
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-700" />
         
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
               <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                  <CalendarDays className="w-4 h-4" /> Feature Premium B2B
               </div>
               <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-none mb-3 group-hover:text-indigo-100 transition-colors">
                 Pastas do Tempo.
               </h2>
               <p className="text-indigo-200/80 font-medium text-sm md:text-base max-w-lg">
                 Abra o Livro Diário interativo. Uma linha cronológica cinematográfica catalogada por <span className="text-white font-bold">Ano {'>'} Mês {'>'} Dia</span> com detalhe dos eventos à hora certa.
               </p>
            </div>
            <div className="flex-shrink-0">
               <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 group-hover:bg-white group-hover:text-slate-900 transition-all text-white">
                 <ArrowRight size={28} />
               </div>
            </div>
         </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <FiscalCard className="bg-white border-transparent shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Vendas do Mês</p>
              <p className="text-2xl font-black text-slate-800 font-mono">
                MZN {resumoData?.totalVendasMes?.toLocaleString('pt-MZ') || 0}
              </p>
            </div>
          </div>
        </FiscalCard>

        <FiscalCard className="bg-white border-transparent shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Total Recebido</p>
              <p className="text-2xl font-black text-slate-800 font-mono">
                MZN {resumoData?.totalRecebido?.toLocaleString('pt-MZ') || 0}
              </p>
            </div>
          </div>
        </FiscalCard>

        <FiscalCard className="bg-white border-transparent shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Cotações Abertas</p>
              <p className="text-2xl font-black text-slate-800 font-mono">
                {resumoData?.cotacoesPendentes || 0}
              </p>
            </div>
          </div>
        </FiscalCard>

        <FiscalCard className="bg-white border-transparent shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-100 text-slate-800 rounded-2xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Emissões Finais</p>
              <p className="text-2xl font-black text-slate-800 font-mono">
                {resumoData?.totalFaturas || 0}
              </p>
            </div>
          </div>
        </FiscalCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Faturação Tradicional */}
        <FiscalCard className="border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Gráfico de Faturação</h2>
            <TrendingUp className="text-emerald-600" size={20} />
          </div>
          
          <div className="space-y-4">
            {faturacaoData?.labels?.map((label: string, index: number) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-2xl transition-colors">
                <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">{label}</span>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-mono font-bold text-slate-800">
                      MZN {faturacaoData.faturado?.[index]?.toLocaleString('pt-MZ')}
                    </p>
                    <p className="text-xs text-emerald-600 font-medium">
                      Liquidado MZN {faturacaoData.recebido?.[index]?.toLocaleString('pt-MZ')}
                    </p>
                  </div>
                </div>
              </div>
            )) || (
              <div className="text-center py-12 text-slate-400 font-medium">
                <p>Nenhuma base de faturação registada neste filtro</p>
              </div>
            )}
          </div>
        </FiscalCard>

        <div className="space-y-8">
           {/* Relatórios Disponíveis B2B */}
           <FiscalCard className="border border-slate-200 shadow-sm">
             <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6">Matrizes Exportáveis</h2>
             <div className="space-y-3">
               <ReportItem
                 icon={<FileText className="text-slate-700" />}
                 title="Histórico de Vendas SAF-T"
                 description="Extração certificada pelo formato AT."
                 format="XML · Excel"
               />
               <ReportItem
                 icon={<TrendingUp className="text-slate-700" />}
                 title="Logística e Imobilizações"
                 description="Análise da valorização de Stock."
                 format="PDF"
               />
               <ReportItem
                 icon={<DollarSign className="text-slate-700" />}
                 title="Contencioso (Pendentes)"
                 description="Faturas não liquidadas na plataforma."
                 format="PDF"
               />
             </div>
           </FiscalCard>
        </div>
      </div>

      {/* MODAL: PASTAS DO TEMPO (LINHA DO TEMPO) */}
      {showTimeline && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xl p-4 overflow-hidden">
           <div className="w-full max-w-4xl h-[90vh] bg-[#fafafa] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col relative animate-in fade-in zoom-in duration-300">
              
              {/* Header Tweak Timeline */}
              <div className="bg-white px-8 py-6 border-b border-slate-200 flex justify-between items-center sticky top-0 z-20">
                 <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Recortes Cronológicos</h3>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Livro Diário • Fluxo Financeiro Oficial</p>
                 </div>
                 <button 
                   onClick={() => setShowTimeline(false)}
                   className="w-12 h-12 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-600 transition-colors"
                 >
                   <X size={24}/>
                 </button>
              </div>

              {/* Feed Content */}
              <div className="flex-1 overflow-y-auto p-4 md:p-10 custom-scrollbar relative">
                 {/* Decorative Center Line */}
                 <div className="absolute left-[39px] md:left-[50px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-slate-200 via-slate-300 to-transparent" />

                 {Object.keys(timelineData).length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-50">
                       <Clock className="w-16 h-16 text-slate-400 mb-4"/>
                       <p className="text-slate-500 font-bold uppercase tracking-widest">Nenhuma ocorrência temporal no cofre</p>
                    </div>
                 ) : (
                    Object.keys(timelineData).sort((a,b) => Number(b)-Number(a)).map(ano => (
                       <div key={ano} className="mb-12 relative z-10">
                          {/* Folder Year Tag */}
                          <div className="flex items-center gap-4 mb-8 sticky top-0 bg-[#fafafa]/90 backdrop-blur-md py-2 z-10 -mx-4 px-4">
                             <div className="bg-slate-900 text-white rounded-xl px-5 py-2 font-black text-xl shadow-lg shadow-slate-900/20">
                               {ano}
                             </div>
                             <div className="h-px flex-1 bg-slate-200"></div>
                          </div>

                          {Object.keys(timelineData[ano]).map(mes => (
                             <div key={mes} className="mb-10 pl-4 md:pl-10">
                                {/* Folder Month Tag */}
                                <div className="mb-6">
                                   <span className="text-blue-600 bg-blue-50 font-black uppercase tracking-[0.2em] text-xs px-3 py-1.5 rounded-lg border border-blue-100">
                                     {mes}
                                   </span>
                                </div>

                                {Object.keys(timelineData[ano][mes]).sort((a,b) => Number(b)-Number(a)).map(dia => (
                                   <div key={dia} className="mb-8 relative group">
                                      {/* Event Node */}
                                      <div className="absolute -left-[30px] md:-left-[43px] w-4 h-4 rounded-full bg-white border-4 border-emerald-500 shadow-sm z-20 top-4" />
                                      
                                      <div className="ml-6 md:ml-10 bg-white rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 hover:border-blue-200 transition-colors">
                                         <div className="flex items-center gap-3 mb-4">
                                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex flex-col items-center justify-center shrink-0">
                                               <span className="font-black text-lg leading-none">{dia}</span>
                                            </div>
                                            <div className="h-px flex-1 bg-slate-100"></div>
                                         </div>

                                         <div className="space-y-4">
                                            {timelineData[ano][mes][dia].map((evt: any, idx: number) => {
                                               const isSaida = evt.valor < 0; // Se fosse passivo
                                               const hora = new Date(evt.createdAt).toLocaleTimeString('pt-MZ', { hour: '2-digit', minute:'2-digit' })
                                               
                                               return (
                                                 <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                                    <div className="flex items-start gap-3">
                                                       <div className="mt-1">
                                                          {isSaida ? <ArrowLeft className="w-4 h-4 text-rose-500" /> : <ArrowRight className="w-4 h-4 text-emerald-500" />}
                                                       </div>
                                                       <div>
                                                         <p className="font-bold text-slate-800 text-sm mb-0.5">Liquidação {evt.metodo} • {evt.proforma?.numeroCompleto}</p>
                                                         <div className="flex items-center gap-2">
                                                            <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded uppercase tracking-wider">{hora}h</span>
                                                            <span className="text-xs text-slate-500 font-medium truncate max-w-[200px]">{evt.proforma?.entidade?.nome || 'Entidade B2B'}</span>
                                                         </div>
                                                       </div>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                       <p className={`font-mono font-black text-lg ${isSaida ? 'text-rose-600' : 'text-emerald-600'}`}>
                                                          {isSaida ? '-' : '+'} {(Math.abs(evt.valor)).toLocaleString('pt-MZ')}
                                                       </p>
                                                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">MZN</p>
                                                    </div>
                                                 </div>
                                               )
                                            })}
                                         </div>
                                      </div>
                                   </div>
                                ))}
                             </div>
                          ))}
                       </div>
                    ))
                 )}
              </div>
           </div>
        </div>
      )}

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
    <div className="flex items-center gap-4 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl hover:bg-white hover:shadow-md transition-all cursor-pointer group">
      <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">{icon}</div>
      <div className="flex-1">
        <p className="font-black text-slate-800 text-sm uppercase tracking-wide mb-0.5">{title}</p>
        <p className="text-xs font-medium text-slate-500">{description}</p>
      </div>
      <div className="text-right">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{format}</p>
        <button className="text-[11px] font-black uppercase tracking-widest text-blue-600 group-hover:underline">
          Extrair
        </button>
      </div>
    </div>
  )
}
