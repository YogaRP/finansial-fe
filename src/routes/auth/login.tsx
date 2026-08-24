import LoginPage from '#/features/auth/login/page/page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/auth/login')({
    component: RouteComponent,
})

function RouteComponent() {
    return <LoginPage />
}
