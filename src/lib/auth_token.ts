// ─────────────────────────────────────────────────────────
//  Access token stored in MEMORY only — never localStorage
//  Why: localStorage is readable by any JS (XSS risk)
//       Memory variable is gone on page refresh — that's fine
//       because the httpOnly refresh token cookie will restore
//       the session silently via /api/auth/refresh
// ─────────────────────────────────────────────────────────

let accessToken: string | null = null

export const getToken = () => accessToken
export const setToken = (token: string) => { accessToken = token }
export const clearToken = () => { accessToken = null }
export const isLoggedIn = () => accessToken !== null

// Decode user info from JWT payload without extra library
// JWT structure: header.payload.signature — payload is base64 JSON
export function getUser(): { user_id: string; email: string } | null {
    if (!accessToken) return null
    try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]))
        return {
            user_id: payload.user_id,
            email: payload.email,
        }
    } catch {
        return null
    }
}

// Check if token is expired without making an API call
// Useful to proactively refresh before a request fails
export function isTokenExpired(): boolean {
    if (!accessToken) return true
    try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]))
        // exp is in seconds, Date.now() is in ms
        return payload.exp * 1000 < Date.now()
    } catch {
        return true
    }
}