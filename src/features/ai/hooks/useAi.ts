import { API_PATHS, QUERY_KEYS, type AskResponse, type ChatMessage } from "#/constant"
import api from "#/lib/api"
import type { APIResponse } from "#/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

// useAIHistory — loads previous chat messages on page mount
export function useAIHistory(limit = 20) {
    return useQuery({
        queryKey: [...QUERY_KEYS.history, limit],
        queryFn: async () => {
            const res = await api.get<APIResponse<ChatMessage[]>>(
                `${API_PATHS.ai.history}?limit=${limit}`
            )
            return res.data.data ?? []
        },
        staleTime: Infinity, // history doesn't change unless we ask something new
    })
}

// useAsk — sends a message to the AI
export function useAsk() {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async (message: string) => {
            const res = await api.post<APIResponse<AskResponse>>(API_PATHS.ai.ask, {
                message,
            })
            return res.data.data
        },
        // Invalidate history so new messages appear if user scrolls up
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: QUERY_KEYS.history })
        },
    })
}