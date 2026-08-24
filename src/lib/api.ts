import axios from 'axios'
import { getToken, setToken, clearToken } from './auth_token'

// ─────────────────────────────────────────────────────────
//  Axios instance — single HTTP client for all API calls
// ─────────────────────────────────────────────────────────

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true, // ← IMPORTANT: send httpOnly cookies on every request
    // Without this, the refresh_token cookie is never sent
    headers: { 'Content-Type': 'application/json' },
})

// ─────────────────────────────────────────────────────────
//  Request interceptor — attach access token to every call
// ─────────────────────────────────────────────────────────

api.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// ─────────────────────────────────────────────────────────
//  Response interceptor — handle token expiry silently
//
//  Flow when access token expires:
//  1. Any request returns 401
//  2. Interceptor calls POST /api/auth/refresh
//     → browser auto-sends httpOnly refresh_token cookie
//  3. Server rotates refresh token, returns new access token
//  4. We store new access token in memory
//  5. Retry the original failed request with new token
//  6. User never sees the 401 — totally transparent
//
//  If refresh also fails (cookie expired/revoked):
//  → clear token, redirect to login
// ─────────────────────────────────────────────────────────

// Flag to prevent multiple simultaneous refresh attempts
// e.g. if 3 requests fail at once, only one refresh call is made
let isRefreshing = false
let refreshQueue: Array<{
    resolve: (token: string) => void
    reject: (error: any) => void
}> = []

// Process queued requests after refresh completes
const processQueue = (error: any, token: string | null) => {
    refreshQueue.forEach(({ resolve, reject }) => {
        if (error) reject(error)
        else resolve(token!)
    })
    refreshQueue = []
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config

        // Only handle 401 — other errors pass through normally
        // _retry flag prevents infinite loop if refresh itself returns 401
        if (error.response?.status !== 401 || original._retry) {
            return Promise.reject(error)
        }

        // Don't try to refresh on auth endpoints themselves
        // (login/refresh/logout failures should go straight to login)
        if (original.url?.includes('/api/auth/')) {
            clearToken()
            window.location.href = '/auth/login'
            return Promise.reject(error)
        }

        original._retry = true

        // If refresh is already in progress, queue this request
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                refreshQueue.push({ resolve, reject })
            }).then((newToken) => {
                original.headers.Authorization = `Bearer ${newToken}`
                return api(original)
            })
        }

        isRefreshing = true

        try {
            // Call refresh — browser sends httpOnly cookie automatically
            // No Authorization header needed here
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/auth/refresh`,
                {},
                { withCredentials: true } // ← must send cookie
            )

            const newToken = res.data.data.access_token
            setToken(newToken)

            // Process any queued requests with the new token
            processQueue(null, newToken)

            // Retry the original failed request
            original.headers.Authorization = `Bearer ${newToken}`
            return api(original)

        } catch (refreshError) {
            // Refresh failed — session is truly expired
            processQueue(refreshError, null)
            clearToken()
            // window.location.href = '/auth/login'
            return Promise.reject(refreshError)

        } finally {
            isRefreshing = false
        }
    }
)

export default api