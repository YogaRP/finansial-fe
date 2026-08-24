import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useRestoreSession } from '#/features/auth/login/hooks/useLogin'

// SessionRestorer — mount this once at the app root
// Silently restores access token from httpOnly cookie on page refresh
// Redirects to login if no valid session exists
export function SessionRestorer({ children }: { children: React.ReactNode }) {
    const navigate = useNavigate()
    const { data: restored, isLoading } = useRestoreSession()

    useEffect(() => {
        if (!isLoading && restored === false) {
            const onAuthPage = window.location.pathname.startsWith('/auth')
            if (!onAuthPage) {
                navigate({ to: '/auth/login' })
            }
        }
    }, [restored, isLoading, navigate])

    // Show nothing while checking session — prevents flash of protected content
    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent
                        rounded-full animate-spin" />
            </div>
        )
    }

    return <>{children}</>
}