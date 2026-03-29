/**
 * Serviço de Cotações - CQRS API
 * Endpoints: /v1/cotacoes
 */
import { api } from '@/lib/api'

export interface ItemCotacaoInput {
  artigoId: string
  codigo?: string
  descricao: string
  quantidade: number
  precoUnitario: number
  desconto?: number
  taxaIva?: number
}

export interface CriarCotacaoInput {
  clienteId: string
  itens: ItemCotacaoInput[]
  validadeDias?: number
  observacoes?: string
}

export interface Cotacao {
  id: string
  numero: string
  status: 'RASCUNHO' | 'SOLICITADA' | 'ENVIADA' | 'ACEITE' | 'REJEITADA' | 'CONVERTIDA' | 'EXPIRADA'
  tenantId: string
  vendedorId: string
  clienteId: string
  subtotal: number
  totalIva: number
  total: number
  validadeDias: number
  dataExpiracao?: string
  dataAceite?: string
  observacoes?: string
  proformaId?: string
  itens: ItemCotacao[]
  createdAt: string
  updatedAt: string
}

export interface ItemCotacao {
  id: string
  cotacaoId: string
  artigoId: string
  codigo: string
  descricao: string
  quantidade: number
  precoUnitario: number
  desconto: number
  taxaIva: number
  totalLinha: number
  ivaLinha: number
  negociado: boolean
  precoOriginal?: number
}

export interface AceitarCotacaoInput {
  notas?: string
  prazoEntrega?: number
}

// Empresa B2B parceira
export interface EmpresaB2B {
  id: string
  nuit: string
  nomeFiscal: string
  nomeComercial?: string
  email?: string
  telefone?: string
}

export const cotacoesService = {
  // Listar empresas disponíveis para B2B
  listarEmpresasB2B: async (): Promise<EmpresaB2B[]> => {
    const { data } = await api.get('/empresas/b2b/disponiveis')
    return data
  },
  // Listar cotações enviadas (vendedor)
  listarEnviadas: async (params?: { page?: number; limit?: number }): Promise<Cotacao[]> => {
    const response = await api.get('/cotacoes/enviadas', { params })
    // Backend retorna { data: Cotacao[], meta: {...} }
    return response.data?.data || []
  },

  // Listar cotações recebidas (cliente)
  listarRecebidas: async (params?: { page?: number; limit?: number }): Promise<Cotacao[]> => {
    const response = await api.get('/cotacoes/recebidas', { params })
    return response.data?.data || []
  },

  // Obter detalhes de uma cotação
  obter: async (id: string) => {
    const { data } = await api.get(`/cotacoes/${id}`)
    return data
  },

  // Criar nova cotação
  criar: async (input: CriarCotacaoInput, idempotencyKey?: string) => {
    const headers: Record<string, string> = {}
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey
    }
    
    // Mapear o input para o formato esperado pelo backend
    const payload = {
      clienteId: input.clienteId,
      itens: input.itens.map(item => ({
        artigoId: item.artigoId,
        codigo: item.codigo || '',
        descricao: item.descricao,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
        desconto: item.desconto || 0,
        taxaIva: item.taxaIva || 17,
      })),
      validadeDias: input.validadeDias || 30,
      observacoes: input.observacoes,
    }
    
    const { data } = await api.post('/cotacoes', payload, { headers })
    return data
  },

  // Aceitar cotação (cliente)
  aceitar: async (id: string, input?: AceitarCotacaoInput) => {
    const { data } = await api.patch(`/cotacoes/${id}/aceitar`, input || {})
    return data
  },

  // Rejeitar cotação (cliente)
  rejeitar: async (id: string, motivo: string) => {
    const { data } = await api.patch(`/cotacoes/${id}/rejeitar`, { motivo })
    return data
  },

  // Gerar proforma a partir da cotação
  gerarProforma: async (id: string) => {
    const { data } = await api.post(`/cotacoes/${id}/proforma`)
    return data
  },

  // === PAGAMENTOS ===
  
  // Iniciar pagamento de proforma
  iniciarPagamento: async (proformaId: string, method: 'MPESA' | 'CASH' | 'ESCROW' | 'CARTAO', metadata?: any) => {
    const { data } = await api.post(`/proformas/${proformaId}/pay`, {
      method,
      metadata,
    })
    return data
  },

  // === WALLET ===
  
  // Obter saldo da wallet
  obterSaldoWallet: async () => {
    const { data } = await api.get('/wallet/balance')
    return data
  },

  // Solicitar levantamento
  solicitarLevantamento: async (amount: number, bankAccount: string) => {
    const { data } = await api.post('/wallet/withdraw', {
      amount,
      bankAccount,
    })
    return data
  },
}
