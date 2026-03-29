import { Calendar, Mail, Phone, Building2, MapPin } from 'lucide-react'
import type { Cotacao } from '@/services/cotacoes.service'
import type { Entidade } from '@/types'
import { StatusBadge } from './status-badge'

interface QuoteSummaryProps {
  cotacao: Cotacao
  cliente?: Entidade | null
}

export function QuoteSummary({ cotacao, cliente }: QuoteSummaryProps) {
  const isExpirada = cotacao.dataExpiracao && new Date(cotacao.dataExpiracao) < new Date()

  return (
    <div className="bg-white rounded-none shadow-[0_0_40px_rgba(0,0,0,0.05)] border border-slate-200 w-full max-w-[210mm] mx-auto min-h-[297mm] p-12 relative overflow-hidden">
      
      {/* Decorative Top Line */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 to-indigo-800" />
      
      {/* Watermark Status */}
      {(cotacao.status === 'ACEITE' || cotacao.status === 'CONVERTIDA') && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 opacity-[0.03] pointer-events-none select-none">
          <p className="text-[140px] font-black text-slate-900 border-[10px] border-slate-900 px-12 py-4 rounded-3xl uppercase tracking-widest">
            {cotacao.status === 'CONVERTIDA' ? 'FACTURADO' : 'ACEITE'}
          </p>
        </div>
      )}

      {/* Header Documento */}
      <div className="flex justify-between items-start mb-16 relative z-10">
        <div>
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
             <Building2 size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-1 uppercase">Cotação Comercial</h1>
          <p className="text-sm font-bold text-slate-500 tracking-widest uppercase mb-4">Doc. Num: {cotacao.numero}</p>
          
          <div className="flex flex-col gap-1 mt-6">
            <p className="text-[13px] font-semibold text-slate-600 flex items-center gap-2">
              <Calendar size={14} className="text-blue-500" />
              Emissão: {new Date(cotacao.createdAt).toLocaleDateString('pt-MZ')}
            </p>
            <p className="text-[13px] font-semibold text-slate-600 flex items-center gap-2">
              <Calendar size={14} className={isExpirada ? 'text-rose-500' : 'text-slate-400'} />
              Validade: {cotacao.dataExpiracao ? new Date(cotacao.dataExpiracao).toLocaleDateString('pt-MZ') : 'N/A'}
              {isExpirada && <span className="text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-md ml-1 uppercase font-bold tracking-wider">Expirada</span>}
            </p>
            <div className="mt-2 text-sm"><StatusBadge status={cotacao.status} /></div>
          </div>
        </div>

        {/* Emissor info (Fornecedor) */}
        <div className="text-right max-w-[250px]">
          <h3 className="text-base font-bold text-slate-800 tracking-tight uppercase mb-2">FORNECEDOR</h3>
          <p className="text-[13px] font-medium text-slate-600 mb-1 leading-snug">Vendedor Titular da Plataforma</p>
          <p className="text-[13px] text-slate-500 flex items-center justify-end gap-1.5 mt-2">
             NUIT: Sistema
          </p>
        </div>
      </div>

      <hr className="border-slate-200 mb-10" />

      {/* Info Cliente */}
      <div className="mb-12 relative z-10 w-3/4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">FACTURAR A:</h3>
        <p className="text-lg font-bold text-slate-800 uppercase tracking-tight mb-1">{cliente ? cliente.nome : 'Cliente Sistema B2B'}</p>
        <div className="space-y-1.5 mt-3">
          {cliente?.nuit && (
            <p className="text-[13px] font-medium text-slate-600">NUIT: <span className="font-bold text-slate-700">{cliente.nuit}</span></p>
          )}
          {cliente?.endereco && (
            <p className="text-[13px] font-medium text-slate-600 flex items-start gap-1.5">
              <MapPin size={14} className="text-slate-400 shrink-0 mt-0.5" />
              {cliente.endereco} {cliente.cidade ? `, ${cliente.cidade}` : ''}
            </p>
          )}
          {cliente?.email && (
            <p className="text-[13px] font-medium text-slate-600 flex items-center gap-1.5">
              <Mail size={14} className="text-slate-400" /> {cliente.email}
            </p>
          )}
          {cliente?.telefone && (
            <p className="text-[13px] font-medium text-slate-600 flex items-center gap-1.5">
              <Phone size={14} className="text-slate-400" /> {cliente.telefone}
            </p>
          )}
        </div>
      </div>

      {/* Tabela de Itens */}
      <div className="mb-8 relative z-10">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-800">
              <th className="py-3 px-2 text-[11px] font-bold text-slate-800 uppercase tracking-widest w-[10%]"># Ref</th>
              <th className="py-3 px-2 text-[11px] font-bold text-slate-800 uppercase tracking-widest w-[40%]">Descrição dos Artigos</th>
              <th className="py-3 px-2 text-[11px] font-bold text-slate-800 uppercase tracking-widest text-center">Qtd</th>
              <th className="py-3 px-2 text-[11px] font-bold text-slate-800 uppercase tracking-widest text-right">P.U (MZN)</th>
              <th className="py-3 px-2 text-[11px] font-bold text-slate-800 uppercase tracking-widest text-right">Total Linha</th>
            </tr>
          </thead>
          <tbody>
            {cotacao.itens?.map((item, idx) => (
              <tr key={idx} className="border-b border-slate-100 group hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-2 text-[13px] font-mono text-slate-500">{item.codigo || `ITM${idx+1}`}</td>
                <td className="py-4 px-2 text-[13px] font-bold text-slate-700">{item.descricao}</td>
                <td className="py-4 px-2 text-[13px] font-semibold text-slate-600 text-center">{item.quantidade}</td>
                <td className="py-4 px-2 text-[13px] font-mono text-slate-600 text-right">
                  {Number(item.precoUnitario).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-4 px-2 text-[13px] font-mono font-bold text-slate-800 text-right">
                  {Number(item.totalLinha).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totais de Fecho */}
      <div className="flex flex-col items-end relative z-10 w-full mb-12">
        <div className="w-1/2 min-w-[300px] border border-slate-200 rounded-xl overflow-hidden bg-slate-50/30">
          <div className="flex justify-between py-3 px-4 border-b border-slate-200">
             <span className="text-[13px] font-semibold text-slate-500 uppercase tracking-wider">Subtotal:</span>
             <span className="text-sm font-mono font-bold text-slate-800">MZN {Number(cotacao.subtotal).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between py-3 px-4 border-b border-slate-200">
             <span className="text-[13px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
               IVA (Apuramento): <span className="bg-slate-200 text-slate-600 px-1 py-0.5 rounded text-[10px]">17% / 16%</span>
             </span>
             <span className="text-sm font-mono font-bold text-slate-800">MZN {Number(cotacao.totalIva).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between py-4 px-4 bg-slate-800 text-white shadow-inner">
             <span className="text-[15px] font-bold uppercase tracking-widest">Total Global:</span>
             <span className="text-lg font-mono font-black">MZN {Number(cotacao.total).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      {/* Notas e Termos */}
      {cotacao.observacoes && (
        <div className="mb-12 relative z-10 bg-blue-50/50 p-4 rounded-lg border border-blue-100">
          <h4 className="text-[11px] font-bold text-blue-800 uppercase tracking-widest mb-1">Observações Padrão:</h4>
          <p className="text-[13px] font-medium text-slate-600 leading-relaxed whitespace-pre-wrap">
            {cotacao.observacoes}
          </p>
        </div>
      )}

      {/* Assinatura B2B */}
      <div className="mt-20 pt-10 border-t-2 border-dashed border-slate-200 relative z-10 flex justify-between items-end">
        <div className="text-center w-64">
           <div className="h-0.5 bg-slate-800 w-full mb-2"></div>
           <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Assinatura Fornecedor</p>
        </div>
        
        <div className="text-center w-64">
           {cotacao.dataAceite ? (
              <p className="text-sm font-black text-emerald-600 uppercase italic mb-3">APROVADO DIGITALMENTE</p>
           ) : (
              <div className="h-0.5 bg-slate-300 w-full mb-2"></div>
           )}
           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Aprovação Cliente</p>
        </div>
      </div>
      
      {/* Footer System Meta */}
      <div className="absolute bottom-6 w-[calc(100%-6rem)] flex justify-between items-center text-[10px] font-medium text-slate-400 uppercase tracking-widest">
         <p>Doc. Gerado via FISCAL.MZ Hub</p>
         <p>REF. {cotacao.id.split('-')[0]}</p>
      </div>

    </div>
  )
}
