import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '#/lib/api'
import { QUERY_KEYS, API_PATHS } from '#/constant'
import type { APIResponse, Budget, BudgetStatus, CreateBudgetRequest } from '#/types'

export function useBudgetStatus() {
    return useQuery({
        queryKey: QUERY_KEYS.budgets.status,
        queryFn: async () => {
            const res = await api.get<APIResponse<BudgetStatus[]>>(API_PATHS.budgets.status)
            return res.data.data
        },
        refetchInterval: 1000 * 60,
    })
}

export function useBudgets() {
    return useQuery({
        queryKey: QUERY_KEYS.budgets.list,
        queryFn: async () => {
            const res = await api.get<APIResponse<Budget[]>>(API_PATHS.budgets.list)
            return res.data.data
        },
    })
}

export function useCreateBudget() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: async (data: CreateBudgetRequest) => {
            const res = await api.post<APIResponse<Budget>>(API_PATHS.budgets.create, data)
            return res.data.data
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.budgets.all }),
    })
}

export function useUpdateBudget() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: async ({ id, ...data }: CreateBudgetRequest & { id: string }) => {
            const res = await api.put<APIResponse<Budget>>(
                API_PATHS.budgets.update(id),
                data
            )
            return res.data.data
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.budgets.all }),
    })
}

export function useDeleteBudget() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(API_PATHS.budgets.delete(id))
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.budgets.all }),
    })
}