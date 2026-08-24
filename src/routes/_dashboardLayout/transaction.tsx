import TransactionsPage from '#/features/transaction/page/TransactionPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_dashboardLayout/transaction')({
    component: RouteComponent,
})

function RouteComponent() {
    return <TransactionsPage />
}
