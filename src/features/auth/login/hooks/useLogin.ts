import { useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery } from '@tanstack/react-query'
import api from '#/lib/api'
import { setToken, clearToken, isLoggedIn, getUser } from '#/lib/auth_token'
import { API_PATHS } from '#/constant'
import type { LoginResponse } from '#/types'
import { toast } from '#/components/ui/toast'

// useAuth — single hook for all auth actions
export function useLogin() {
    const navigate = useNavigate()

    const login = useMutation({
        mutationFn: async (data: { email: string; password: string }) => {
            const res = await api.post<{ success: boolean; data: LoginResponse }>(
                API_PATHS.auth.login,
                data
            )
            return res.data.data
        },
        onSuccess: (data) => {
            setToken(data.access_token)
            toast.add({
                type: "success",
                description: "Signed in"
            })
            navigate({ to: '/dashboard' })
        },
        onError: () => {
            toast.add({
                type: "error",
                description: "Invalid email or password"
            })
        },
    })

    const logout = useMutation({
        mutationFn: async () => {
            // Tell server to revoke refresh token + clear cookie
            await api.post(API_PATHS.auth.logout)
        },
        onSettled: () => {
            // Always clear local token regardless of server response
            clearToken()
            toast.add({
                type: "success",
                description: "Signed out"
            })
            navigate({ to: '/auth/login' })
        },
    })

    return {
        login,
        logout,
        isLoggedIn: isLoggedIn(),
        user: getUser(),
    }
}

// useRestoreSession — call this once on app startup
// When user refreshes the page, accessToken in memory is gone.
// This silently calls /refresh to get a new access token using the httpOnly cookie.
// If cookie is gone/expired → user goes to login normally.
export function useRestoreSession() {
    return useQuery({
        queryKey: ['session', 'restore'],
        queryFn: async () => {
            try {
                const res = await api.post<{ success: boolean; data: { access_token: string } }>(
                    API_PATHS.auth.refresh
                )
                setToken(res.data.data.access_token)
                return true
            } catch {
                // No valid cookie — user needs to log in
                clearToken()
                return false
            }
        },
        // Only run once on mount — not on window focus or refetch
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: true,
        retry: false, // don't retry — if refresh fails, go to login
    })
}