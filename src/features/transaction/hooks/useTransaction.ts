import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '#/lib/api'
import { QUERY_KEYS, API_PATHS, PAGINATION } from '#/constant'
import type {
    PaginatedAPIResponse,
    APIResponse,
    Transaction,
    CreateTransactionRequest,
    TrxCategory,
} from '#/types'

export function useTransactions(page: number = PAGINATION.DEFAULT_PAGE, category?: TrxCategory, search?: string) {
    return useQuery({
        queryKey: QUERY_KEYS.transactions.list(page, category, search),
        queryFn: async () => {
            const params = new URLSearchParams({
                page: String(page),
                limit: String(PAGINATION.DEFAULT_LIMIT),
            })
            if (category) params.set('category', category)
            if (search) params.set('search', search)
            const res = await api.get<PaginatedAPIResponse<Transaction>>(
                `${API_PATHS.transactions.list}?${params}`
            )
            return res.data
        },
    })
}

export function useCreateTransaction() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: async (data: CreateTransactionRequest) => {
            const res = await api.post<APIResponse<Transaction>>(
                API_PATHS.transactions.create,
                data
            )
            return res.data.data
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.transactions.all }),
    })
}

export function useDeleteTransaction() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(API_PATHS.transactions.delete(id))
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.transactions.all }),
    })
}