import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Search, CheckCircle, XCircle, FileText, Building2, Calendar, Hash, QrCode, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';

export const Route = createFileRoute('/validar')({
  component: ValidarDocumentoPage,
});

interface ValidacaoResult {
  success: boolean;
  valido: boolean;
  mensagem?: string;
  documento?: {
    numero: string;
    tipo: string;
    dataEmissao: string;
    empresa: string;
    entidade: string;
    total: number;
    estado: string;
  };
}

function ValidarDocumentoPage() {
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<ValidacaoResult | null>(null);
  const [erro, setErro] = useState('');

  const handleValidar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) return;

    setLoading(true);
    setErro('');
    setResultado(null);

    try {
      const response = await api.get(`/fiscal/emissao/validar?codigo=${codigo.trim()}`);
      setResultado(response.data);
    } catch (error: any) {
      setErro(error.response?.data?.message || 'Erro ao validar documento');
    } finally {
      setLoading(false);
    }
  };

  const getTipoDocumentoLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      'FACTURA': 'Factura',
      'FACTURA_RECIBO': 'Factura-Recibo',
      'NOTA_CREDITO': 'Nota de Crédito',
      'NOTA_DEBITO': 'Nota de Débito',
      'RECIBO': 'Recibo',
      'GUIA': 'Guia de Transporte',
      'PROFORMA': 'Proforma',
      'COTACAO': 'Cotação',
    };
    return labels[tipo] || tipo;
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <header className="bg-[#1e3a5f] text-white py-6">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Validação de Documentos Fiscais</h1>
              <p className="text-sm text-white/70">FISCAL.MZ - Sistema de Gestão Fiscal</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Descrição */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-[#0f172a] mb-2">
            Verifique a autenticidade do documento
          </h2>
          <p className="text-[#64748b]">
            Insira o código de validação de 8 caracteres presente no documento fiscal
          </p>
        </div>

        {/* Formulário de Validação */}
        <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-6 mb-6">
          <form onSubmit={handleValidar} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0f172a] mb-2">
                Código de Validação
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94a3b8]" />
                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    placeholder="Ex: ABCD1234"
                    maxLength={8}
                    className="w-full pl-10 pr-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent uppercase tracking-widest text-lg"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || codigo.length < 8}
                  className="px-6 py-3 bg-[#1e3a5f] text-white font-medium rounded-xl hover:bg-[#152a45] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Validando...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      Validar
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-xs text-[#64748b]">
                O código de validação encontra-se na secção "Dados de Validação Fiscal" do documento
              </p>
            </div>
          </form>
        </div>

        {/* Erro */}
        {erro && (
          <div className="bg-[#fee2e2] border border-[#fecaca] rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-[#991b1b]" />
              <p className="text-[#991b1b]">{erro}</p>
            </div>
          </div>
        )}

        {/* Resultado */}
        {resultado && (
          <div className={`rounded-xl border p-6 mb-6 ${
            resultado.valido 
              ? 'bg-[#d1fae5] border-[#6ee7b7]' 
              : 'bg-[#fee2e2] border-[#fecaca]'
          }`}>
            <div className="flex items-center gap-3 mb-6">
              {resultado.valido ? (
                <>
                  <div className="w-12 h-12 bg-[#059669] rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#065f46]">Documento Válido</h3>
                    <p className="text-[#065f46]/70">Este documento foi emitido fiscalmente e está registado no sistema</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 bg-[#dc2626] rounded-full flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#991b1b]">Documento Inválido</h3>
                    <p className="text-[#991b1b]/70">{resultado.mensagem || 'Documento não encontrado ou cancelado'}</p>
                  </div>
                </>
              )}
            </div>

            {/* Detalhes do Documento */}
            {resultado.documento && (
              <div className="bg-white rounded-xl border border-[#e2e8f0] p-6">
                <h4 className="font-bold text-[#0f172a] mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#1e3a5f]" />
                  Detalhes do Documento
                </h4>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-[#64748b]" />
                      <div>
                        <p className="text-xs text-[#64748b]">Número</p>
                        <p className="font-medium text-[#0f172a]">{resultado.documento.numero}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <QrCode className="w-4 h-4 text-[#64748b]" />
                      <div>
                        <p className="text-xs text-[#64748b]">Tipo</p>
                        <p className="font-medium text-[#0f172a]">{getTipoDocumentoLabel(resultado.documento.tipo)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-[#64748b]" />
                      <div>
                        <p className="text-xs text-[#64748b]">Data de Emissão</p>
                        <p className="font-medium text-[#0f172a]">
                          {new Date(resultado.documento.dataEmissao).toLocaleDateString('pt-MZ')}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Building2 className="w-4 h-4 text-[#64748b]" />
                      <div>
                        <p className="text-xs text-[#64748b]">Empresa Emissora</p>
                        <p className="font-medium text-[#0f172a]">{resultado.documento.empresa}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Building2 className="w-4 h-4 text-[#64748b]" />
                      <div>
                        <p className="text-xs text-[#64748b]">Cliente</p>
                        <p className="font-medium text-[#0f172a]">{resultado.documento.entidade || 'Consumidor Final'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Hash className="w-4 h-4 text-[#64748b]" />
                      <div>
                        <p className="text-xs text-[#64748b]">Valor Total</p>
                        <p className="font-medium text-[#0f172a]">
                          {Number(resultado.documento.total).toLocaleString('pt-MZ', {
                            style: 'currency',
                            currency: 'MZN'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Selo de Validação */}
                <div className="mt-6 pt-4 border-t border-[#e2e8f0]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-[#059669]" />
                      <span className="text-sm text-[#065f46]">
                        Validado em: {new Date().toLocaleString('pt-MZ')}
                      </span>
                    </div>
                    <div className="text-xs text-[#64748b]">
                      Código: {codigo.toUpperCase()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Instruções */}
        {!resultado && !erro && (
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-6">
            <h3 className="font-bold text-[#0f172a] mb-4">Como validar um documento?</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-[#dbeafe] rounded-xl flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6 text-[#1e40af]" />
                </div>
                <h4 className="font-medium text-[#0f172a] mb-1">1. Localize o código</h4>
                <p className="text-sm text-[#64748b]">Encontre o código de validação na secção fiscal do documento</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-[#dbeafe] rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Hash className="w-6 h-6 text-[#1e40af]" />
                </div>
                <h4 className="font-medium text-[#0f172a] mb-1">2. Digite o código</h4>
                <p className="text-sm text-[#64748b]">Insira os 8 caracteres do código de validação no campo acima</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-[#dbeafe] rounded-xl flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-6 h-6 text-[#1e40af]" />
                </div>
                <h4 className="font-medium text-[#0f172a] mb-1">3. Verifique</h4>
                <p className="text-sm text-[#64748b]">Confirme se o documento é válido e autêntico</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-[#64748b]">
            Em caso de dúvidas, contacte o suporte através de{' '}
            <a href="mailto:suporte@fiscal.mz" className="text-[#1e3a5f] hover:underline">
              suporte@fiscal.mz
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
