import { createFileRoute, Link } from '@tanstack/react-router'
import { FileText, Download, Loader2, Calculator, ArrowRight, ShieldCheck, Scale, FileSpreadsheet } from 'lucide-react'
import { useState } from 'react'
import { useDeclaracoesIVA, useGerarModeloA } from '@/hooks/use-fiscal'
import { useFaturas } from '@/hooks/use-documentos'

export const Route = createFileRoute('/fiscal')({
  component: FiscalPage,
})

function FiscalPage() {
  const [ano, setAno] = useState(new Date().getFullYear())
  const [mes, setMes] = useState(new Date().getMonth() + 1)
  const { data: declaracoes, isLoading } = useDeclaracoesIVA({ ano })
  const { data: faturas } = useFaturas()
  const gerarMutation = useGerarModeloA()
  
  const declaracaoAtual = declaracoes?.find((d: any) => d.periodoMes === mes && d.periodoAno === ano)

  const handleGerarModeloA = async () => {
    try {
      await gerarMutation.mutateAsync({ ano, mes })
      alert('Apuramento tributário processado com sucesso.')
    } catch (error: any) {
      alert('Erro ao apurar: ' + error.message)
    }
  }

  const meses = [
    { value: 1, label: 'Janeiro' }, { value: 2, label: 'Fevereiro' }, { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' }, { value: 5, label: 'Maio' }, { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' }, { value: 8, label: 'Agosto' }, { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' }, { value: 11, label: 'Novembro' }, { value: 12, label: 'Dezembro' },
  ]

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Premium */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-[-10%] w-[50%] h-[200%] bg-blue-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
        
        <div className="relative z-10 w-full md:w-2/3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-500/20 text-blue-300 rounded-full text-[11px] font-black uppercase tracking-widest mb-4 border border-blue-500/30">
            <Scale className="w-4 h-4" /> Inteligência Tributária Moçambicana (AGT)
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Apuramento de IVA.</h1>
          <p className="text-slate-400 font-medium text-sm leading-relaxed max-w-lg">
            Cruzamento automático do "IVA Líquidado" (Facturado a Clientes) vs "IVA Dedutível" (Faturas pagas a Fornecedores via B2B). Geração instantânea da Declaração Modelo A.
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0 bg-white/5 p-2 rounded-2xl backdrop-blur-md border border-white/10">
          <select
            value={mes}
            onChange={(e) => setMes(Number(e.target.value))}
            className="px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold uppercase tracking-wider min-w-[140px]"
          >
            {meses.map(m => (<option key={m.value} value={m.value}>{m.label}</option>))}
          </select>
          <select
            value={ano}
            onChange={(e) => setAno(Number(e.target.value))}
            className="px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold uppercase tracking-wider"
          >
            {[2024, 2025, 2026].map(a => (<option key={a} value={a}>{a}</option>))}
          </select>
          
          <button
            onClick={handleGerarModeloA}
            disabled={gerarMutation.isPending}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50 text-sm font-black uppercase tracking-wide whitespace-nowrap"
          >
            {gerarMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Calculator className="w-5 h-5" />}
            {declaracaoAtual ? 'Re-Apurar' : 'Apurar Período'}
          </button>
        </div>
      </div>

      {!declaracaoAtual && !isLoading && (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
          <FileSpreadsheet className="w-20 h-20 text-slate-300 mx-auto mb-6" strokeWidth={1} />
          <h3 className="text-2xl font-black text-slate-800 mb-2">Sem Apuramento Neste Período</h3>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto font-medium">
            Clique no botão acima para os robôs do FISCAL.MZ vasculharem os Cofres de Vendas e Compras e gerarem a Declaração Oficial.
          </p>
        </div>
      )}

      {/* Dashboard Tributário Master */}
      {declaracaoAtual && (
        <div className="space-y-6">
          
          {/* Top KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">IVA Liquidado (A Entregar)</h4>
              <p className="text-3xl font-black text-slate-800 tracking-tight font-mono">
                MZN {declaracaoAtual.q6IvaLiquidado.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
              </p>
              <div className="mt-4 flex gap-2">
                 <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md uppercase tracking-wider">Base Auto-Calculada (Facturas Pagas)</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-[0_4px_24px_rgba(16,185,129,0.05)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 text-emerald-100"><ShieldCheck size={64}/></div>
              <h4 className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mb-1 relative z-10">IVA Dedutível (Despesas B2B)</h4>
              <p className="text-3xl font-black text-emerald-900 tracking-tight font-mono relative z-10">
                MZN {declaracaoAtual.q6IvaDedutivel.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
              </p>
              <div className="mt-4 flex gap-2 relative z-10">
                 <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md uppercase tracking-wider">Justificado por e-Fatura</span>
              </div>
            </div>

            <div className={`p-6 rounded-3xl border relative overflow-hidden ${declaracaoAtual.q6IvaAPagar > 0 ? 'bg-rose-50 border-rose-200 shadow-[0_4px_24px_rgba(244,63,94,0.08)]' : 'bg-blue-50 border-blue-200 shadow-[0_4px_24px_rgba(59,130,246,0.08)]'}`}>
              <h4 className={`text-[11px] font-bold uppercase tracking-widest mb-1 ${declaracaoAtual.q6IvaAPagar > 0 ? 'text-rose-600' : 'text-blue-600'}`}>
                {declaracaoAtual.q6IvaAPagar > 0 ? 'Estado: Imposto a Entregar' : 'Estado: Crédito a Transportar'}
              </h4>
              <p className={`text-3xl font-black tracking-tight font-mono ${declaracaoAtual.q6IvaAPagar > 0 ? 'text-rose-900' : 'text-blue-900'}`}>
                MZN {Math.abs(declaracaoAtual.q6IvaAPagar > 0 ? declaracaoAtual.q6IvaAPagar : declaracaoAtual.q6CreditoTransportar).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
              </p>
              <div className="mt-4 w-full h-1.5 bg-white/50 rounded-full overflow-hidden">
                <div className={`h-full ${declaracaoAtual.q6IvaAPagar > 0 ? 'bg-rose-500' : 'bg-blue-500'}`} style={{width: '100%'}}></div>
              </div>
            </div>
          </div>

          {/* Paper View - Declaração Modelo A */}
          <div className="bg-[#fdffff] rounded-none shadow-xl border border-slate-300 max-w-5xl mx-auto mt-12 p-10 md:p-16 relative">
            
            {/* Cabecalho Modelo A AT */}
            <div className="flex border-b-4 border-slate-900 pb-6 mb-8 gap-8 items-end">
              <div className="flex-1">
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">República de Moçambique</h2>
                <h3 className="text-base font-bold text-slate-600 tracking-widest uppercase mt-2">Autoridade Tributária - Direcção Geral de Impostos</h3>
              </div>
              <div className="text-right border-4 border-slate-900 p-4 min-w-[200px]">
                <p className="text-2xl font-black text-slate-900 uppercase">MODELO A</p>
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-1">Declaração Periódica de IVA</p>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-12">
              
              {/* Quadro 1 e 2 - Vendas */}
              <div>
                 <div className="bg-slate-900 text-white p-2 font-bold text-xs uppercase tracking-widest mb-4">Quadro 01 - Transmissão de Bens e Serviços (Vendas)</div>
                 
                 <table className="w-full text-sm mb-8">
                   <thead>
                     <tr className="border-b-2 border-slate-300 text-[10px] text-slate-500 uppercase tracking-wider text-right">
                       <th className="text-left pb-2 font-bold">Base de Incidência</th>
                       <th className="pb-2 font-bold">Valor (MZN)</th>
                       <th className="pb-2 font-bold">Imposto a Favor do Estado</th>
                     </tr>
                   </thead>
                   <tbody className="font-mono text-[13px] text-slate-800">
                     <tr className="border-b border-slate-100">
                       <td className="py-3 font-sans font-medium text-xs">Operações Taxa Padrão (16/17%)</td>
                       <td className="py-3 text-right">{(declaracaoAtual.q1VendasBens16 + declaracaoAtual.q1VendasServicos16).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                       <td className="py-3 text-right font-bold">{declaracaoAtual.q1TotalIva16.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                     </tr>
                     <tr className="border-b border-slate-100">
                       <td className="py-3 font-sans font-medium text-xs">Operações Taxa Reduzida (5%)</td>
                       <td className="py-3 text-right">{(declaracaoAtual.q3VendasBens5 + declaracaoAtual.q3VendasServicos5).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                       <td className="py-3 text-right font-bold">{declaracaoAtual.q3TotalIva5.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                     </tr>
                     <tr className="bg-slate-50 border-y-2 border-slate-200">
                       <td className="py-3 font-sans font-bold text-sm uppercase">Total Quadro 01</td>
                       <td className="py-3 text-right font-bold">...</td>
                       <td className="py-3 text-right font-black text-base">{declaracaoAtual.q6IvaLiquidado.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                     </tr>
                   </tbody>
                 </table>
              </div>

              {/* Quadro 5 - Compras e Dedutivel */}
              <div>
                 <div className="bg-slate-900 text-white p-2 font-bold text-xs uppercase tracking-widest mb-4">Quadro 05 - Imposto Dedutível (Despesas B2B / Importações)</div>
                 
                 <table className="w-full text-sm mb-8">
                   <thead>
                     <tr className="border-b-2 border-slate-300 text-[10px] text-slate-500 uppercase tracking-wider text-right">
                       <th className="text-left pb-2 font-bold">Natureza da Despesa</th>
                       <th className="pb-2 font-bold">Valor Base (MZN)</th>
                       <th className="pb-2 font-bold">Imposto a Favor Sujeito</th>
                     </tr>
                   </thead>
                   <tbody className="font-mono text-[13px] text-slate-800">
                     <tr className="border-b border-slate-100">
                       <td className="py-3 font-sans font-medium text-xs">Despesas Internas (16/17%)</td>
                       <td className="py-3 text-right">{(declaracaoAtual.q5ComprasBens16 + declaracaoAtual.q5ComprasServicos16).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                       <td className="py-3 text-right font-bold">{declaracaoAtual.q5Iva16.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                     </tr>
                     <tr className="border-b border-slate-100">
                       <td className="py-3 font-sans font-medium text-xs">Importações (Alfandega)</td>
                       <td className="py-3 text-right">{(declaracaoAtual.q5ImportacoesBens + declaracaoAtual.q5ImportacoesServicos).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                       <td className="py-3 text-right font-bold">{declaracaoAtual.q5ImportacoesIva.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                     </tr>
                     {declaracaoAtual.q6CreditoAnterior > 0 && (
                        <tr className="border-b border-slate-100 text-blue-800 bg-blue-50/50">
                          <td className="py-3 font-sans font-bold text-xs">Crédito Transportado (Mês Ant.)</td>
                          <td className="py-3 text-right">--</td>
                          <td className="py-3 text-right font-bold">{declaracaoAtual.q6CreditoAnterior.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                        </tr>
                     )}
                     <tr className="bg-slate-50 border-y-2 border-slate-200">
                       <td className="py-3 font-sans font-bold text-sm uppercase">Total Quadro 05</td>
                       <td className="py-3 text-right font-bold">...</td>
                       <td className="py-3 text-right font-black text-base">{declaracaoAtual.q6IvaDedutivel.toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</td>
                     </tr>
                   </tbody>
                 </table>
              </div>

            </div>

            {/* Quadro Final Apuramento */}
            <div className="bg-slate-100 border-[3px] border-slate-900 p-6 flex flex-col items-center">
               <h4 className="font-black text-slate-900 uppercase tracking-[0.2em] mb-4">Quadro 06 - Apuramento Final do Registo C.I.V.A</h4>
               <div className="flex w-full justify-between items-center max-w-2xl px-8 py-4 bg-white border border-slate-300">
                  <span className="font-bold text-slate-600 uppercase tracking-widest text-sm text-center">
                    {declaracaoAtual.q6IvaAPagar > 0 ? 'Total Imposto A Pagar ao Estado' : 'Crédito Adquirido (Não Pagável)'}
                  </span>
                  <span className={`font-mono font-black text-3xl tracking-tight ${declaracaoAtual.q6IvaAPagar > 0 ? 'text-rose-600' : 'text-blue-600'}`}>
                    MZN {Math.abs(declaracaoAtual.q6IvaAPagar > 0 ? declaracaoAtual.q6IvaAPagar : declaracaoAtual.q6CreditoTransportar).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
                  </span>
               </div>
            </div>

            {/* Ações Impressao */}
            <div className="absolute top-10 right-10 flex gap-2">
               <button className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2">
                 <FileText size={16} /> Exportar XML (AGT)
               </button>
               <button className="bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-900 px-6 py-3 rounded text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2">
                 <Download size={16} /> Imprimir PDF Oficial
               </button>
            </div>

          </div>
        </div>
      )}

      {/* Faturas Recentes Baseadas */}
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest pt-8 border-t border-slate-200">Cofre de Documentos (Base Base de Apuramento)</h3>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mix-blend-multiply">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Documento Venda/Compra</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Cliente / NUIT</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">Incidência</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">IVA Transacionado</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">Data Saf-T</th>
            </tr>
          </thead>
          <tbody>
            {faturas?.slice(0, 5).map((fatura: any) => (
              <tr key={fatura.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors cursor-pointer group">
                <td className="py-4 px-6">
                  <span className="font-mono text-[13px] font-bold text-slate-700 group-hover:text-blue-600 transition-colors">{fatura.numeroCompleto}</span>
                </td>
                <td className="py-4 px-6">
                  <p className="font-bold text-[13px] text-slate-700">{fatura.entidade?.nome || 'Cliente A Pronto'}</p>
                </td>
                <td className="py-4 px-6 text-right font-mono text-[13px] text-slate-600">
                  MZN {(fatura.totalPagar || 0).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-4 px-6 text-right font-mono font-bold text-[13px] text-blue-600">
                  + MZN {(fatura.totalIva || 0).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-4 px-6 text-right text-[13px] font-semibold text-slate-500">
                  {new Date(fatura.dataEmissao).toLocaleDateString('pt-MZ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-4 text-center bg-slate-50 text-[11px] font-bold text-slate-400 uppercase tracking-widest hover:bg-slate-100 transition-colors cursor-pointer">
           Ver Extrato SAF-T Completo
        </div>
      </div>
    </div>
  )
}
