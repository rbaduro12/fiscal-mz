import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { marketplaceService } from '@/lib/api'

// Keys para o cache do React Query
export const marketplaceKeys = {
  all: ['marketplace'] as const,
  categorias: () => [...marketplaceKeys.all, 'categorias'] as const,
  empresas: (params: any) => [...marketplaceKeys.all, 'empresas', params] as const,
  catalogo: (empresaId: string, params: any) => [...marketplaceKeys.all, 'catalogo', empresaId, params] as const,
}

export function useMarketplaceCategorias() {
  return useQuery({
    queryKey: marketplaceKeys.categorias(),
    queryFn: () => marketplaceService.listarCategorias(),
    staleTime: 1000 * 60 * 60, // 1 hora (categorias raramente mudam)
  })
}

export function useMarketplaceEmpresas(params?: { categoria?: string; search?: string }) {
  return useQuery({
    queryKey: marketplaceKeys.empresas(params),
    queryFn: () => marketplaceService.listarEmpresas(params),
    staleTime: 1000 * 60 * 5, // 5 minutos
  })
}

export function useMarketplaceCatalogo(empresaId: string, params?: { search?: string }) {
  return useQuery({
    queryKey: marketplaceKeys.catalogo(empresaId, params),
    queryFn: () => marketplaceService.obterCatalogo(empresaId, params),
    enabled: !!empresaId,
    staleTime: 1000 * 60 * 5,
  })
}

export function useSolicitarCotacaoB2B() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: marketplaceService.solicitarCotacao,
    onSuccess: () => {
      // Invalidar queries relevantes após o sucesso (ex: cotações emitidas/recebidas)
      queryClient.invalidateQueries({ queryKey: ['cotacoes'] })
    },
  })
}
