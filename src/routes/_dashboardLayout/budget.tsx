import BudgetPage from '#/features/budget/page/page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_dashboardLayout/budget')({
    component: RouteComponent,
})

function RouteComponent() {
    return <BudgetPage />
}
