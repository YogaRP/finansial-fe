import DashboardPage from '#/features/dashboard/page/page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_dashboardLayout/dashboard')({
    component: RouteComponent,
})

function RouteComponent() {
    return <DashboardPage />
}
