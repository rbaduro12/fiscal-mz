import { createFileRoute } from '@tanstack/react-router'
import { Package, Box, AlertTriangle, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react'
import { useState, useEffect } from 'react'

export const Route = createFileRoute('/armazem')({
  component: ArmazemDashboard,
})

function ArmazemDashboard() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simular carregamento inicial dos dados do Dashbaord
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-[60vh] animate-pulse">
        <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Sincronizando Armazém...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Header Armazem */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Box className="w-8 h-8 text-blue-600" />
            Estado do Armazém
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-2">
            Visão geral inteligente de stock, imobilizado e ruturas em tempo real.
          </p>
        </div>
        
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white text-slate-700 text-sm font-bold rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex items-center gap-2">
            <TrendingUp size={16} className="text-blue-500" />
            Gerar Inventário
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-blue-300 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -z-0 opacity-50 group-hover:scale-110 transition-transform" />
          <div className="relative z-10 w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-4 shadow-sm">
            <Package size={24} strokeWidth={2.5} />
          </div>
          <h3 className="text-[13px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Produtos</h3>
          <p className="text-3xl font-black text-slate-800 font-mono tracking-tight">1,248</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 w-max px-2 py-1 rounded-md">
            <ArrowUpRight size={14} /> +12 esta semana
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-indigo-300 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -z-0 opacity-50 group-hover:scale-110 transition-transform" />
          <div className="relative z-10 w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 mb-4 shadow-sm">
            <Box size={24} strokeWidth={2.5} />
          </div>
          <h3 className="text-[13px] font-bold text-slate-400 uppercase tracking-wider mb-1">Imobilizado Atual</h3>
          <p className="text-3xl font-black text-slate-800 tracking-tight">
            MZN <span className="font-mono">4.2M</span>
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
            Baseado no Custo Médio
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-6 rounded-2xl border border-rose-200 shadow-[0_4px_20px_rgba(244,63,94,0.05)] relative overflow-hidden group hover:border-rose-300 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -z-0 opacity-50 group-hover:scale-110 transition-transform" />
          <div className="relative z-10 w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center text-rose-600 mb-4 shadow-sm">
            <AlertTriangle size={24} strokeWidth={2.5} />
          </div>
          <h3 className="text-[13px] font-bold text-slate-400 uppercase tracking-wider mb-1">Alertas de Ruptura</h3>
          <p className="text-3xl font-black text-rose-600 font-mono tracking-tight">14</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-rose-600 bg-rose-50 w-max px-2 py-1 rounded-md">
            <ArrowDownRight size={14} /> Stock Crítico
          </div>
        </div>
      </div>

      {/* Main Layout Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        
        {/* Gráfico/Lista Categoria Produtos */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Últimas Movimentações (Stock)</h3>
          
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${i % 2 === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                    {i % 2 === 0 ? '+' : '-'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Cimento Portland 42.5N</p>
                    <p className="text-xs text-slate-500 font-medium">Lote #29381 • Hoje, 14:32</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-black font-mono ${i % 2 === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {i % 2 === 0 ? '+ 200' : '- 50'} SK
                  </p>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                    {i % 2 === 0 ? 'Entrada (Compra)' : 'Saída (Fatura B2B)'}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Bloco Lateral: Alertas Críticos */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-xl p-6 text-white relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-rose-500/20 blur-3xl rounded-full pointer-events-none" />
          
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <AlertTriangle size={20} className="text-rose-400" />
            Stock Crítico
          </h3>
          <p className="text-slate-400 text-sm font-medium mb-6">
            Artigos abaixo do limite mínimo definido na ficha.
          </p>

          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-700/50 p-3 rounded-lg border border-slate-600/50 flex items-center justify-between hover:bg-slate-700 transition-colors cursor-pointer">
                <div>
                  <p className="text-sm font-bold text-slate-200">Varão Nervurado 12mm</p>
                  <p className="text-xs text-slate-400">Min: 50 Toneladas</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-rose-400">12<span className="text-xs font-normal"> t</span></p>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-6 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-bold rounded-xl transition-all border border-white/10">
            Ver Todos os Alertas
          </button>
        </div>

      </div>
    </div>
  )
}
