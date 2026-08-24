import { Bell, Plus, TrendingDown, Receipt, Wallet } from 'lucide-react'
import { useBudgetStatus } from '#/features/budget/hooks/useBudget'
import { useTransactions } from '#/features/transaction/hooks/useTransaction'
import { formatRupiah, formatRelativeTime } from '#/lib/utils'
import { getBudgetColor, PERIOD_CONFIG, calcBudgetStats } from '#/constant/index'
import { StatCardSkeleton, TransactionRowSkeleton } from '#/components/Skeleton'
import { EmptyState } from '#/components/EmptyState'
import { CategoryBadge } from '#/components/CategoryBadge'
import { Link } from '@tanstack/react-router'
import { TransactionModal } from '#/features/transaction/components/TransactionModal'
import { useState } from 'react'


export default function Dashboard() {
    const [showModal, setShowModal] = useState(false)

    const {
        data: budgetStatuses,
        isLoading: budgetLoading,
    } = useBudgetStatus()

    const {
        data: txnData,
        isLoading: txnLoading,
    } = useTransactions(1)


    // Total spent — from monthly budget status if exists, else sum all
    const monthlyStatus = budgetStatuses?.find((s) => s.period === 'monthly')
    const totalSpent = monthlyStatus?.spent ?? 0

    const recentTransactions = txnData?.data.slice(0, 5) ?? []

    return (
        <div className="p-6 space-y-6">

            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-[17px] font-medium text-gray-900">Overview</h1>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-1.5 h-8.5 px-3.5 bg-blue-600
                     hover:bg-blue-700 text-white rounded-lg text-[13px]
                     font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Add transaction
                    </button>
                </div>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-3 gap-3">
                {budgetLoading ? (
                    <>
                        <StatCardSkeleton />
                        <StatCardSkeleton />
                        <StatCardSkeleton />
                    </>
                ) : (
                    <>
                        <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-start gap-3.5">
                            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                                <TrendingDown className="w-4.5 h-4.5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-[20px] font-medium text-gray-900 leading-tight">
                                    {formatRupiah(totalSpent)}
                                </p>
                                <p className="text-[12px] text-gray-400 mt-0.5">Spent this month</p>
                            </div>
                        </div>

                        <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-start gap-3.5">
                            <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                                <Receipt className="w-4.5 h-4.5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-[20px] font-medium text-gray-900 leading-tight">
                                    {txnData?.meta?.total ?? 0}
                                </p>
                                <p className="text-[12px] text-gray-400 mt-0.5">Total transactions</p>
                            </div>
                        </div>

                        <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-start gap-3.5">
                            <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                                <Wallet className="w-4.5 h-4.5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-[20px] font-medium text-gray-900 leading-tight">
                                    {budgetStatuses?.length ?? 0} budgets
                                </p>
                                <p className="text-[12px] text-gray-400 mt-0.5">Active periods</p>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Budget + Transactions grid */}
            <div className="grid grid-cols-2 gap-4">

                {/* Budget status — per period, no category */}
                <div className="bg-white border border-gray-100 rounded-xl p-5">
                    <h2 className="text-[14px] font-medium text-gray-900 mb-4">Budget status</h2>

                    {budgetLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="space-y-2">
                                    <div className="h-3 bg-gray-100 rounded animate-pulse w-24" />
                                    <div className="h-1.5 bg-gray-100 rounded-full animate-pulse" />
                                </div>
                            ))}
                        </div>
                    ) : !budgetStatuses || budgetStatuses.length === 0 ? (
                        <EmptyState
                            title="No budgets set"
                            description="Set a budget limit to start tracking your spending."
                        />
                    ) : (
                        <div className="space-y-4">
                            {budgetStatuses.map((status) => {
                                // Frontend calculates percentage and remaining
                                const { percentage } = calcBudgetStats(status.spent, status.limit)
                                const color = getBudgetColor(percentage)

                                return (
                                    <div key={status.id}>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-[13px] font-medium text-gray-800 capitalize">
                                                {PERIOD_CONFIG[status.period].label} budget
                                            </span>
                                            <span className={`text-[12px] font-medium ${color.text}`}>
                                                {Math.round(percentage)}%
                                            </span>
                                        </div>

                                        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${color.bar}`}
                                                style={{ width: `${Math.min(percentage, 100)}%` }}
                                            />
                                        </div>

                                        <div className="flex justify-between mt-1">
                                            <span className="text-[11px] text-gray-400">
                                                {formatRupiah(status.spent)} spent
                                            </span>
                                            <span className="text-[11px] text-gray-400">
                                                of {formatRupiah(status.limit)}
                                            </span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                {/* Recent transactions */}
                <div className="bg-white border border-gray-100 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-[14px] font-medium text-gray-900">Recent transactions</h2>
                        <Link
                            to="/transaction"
                            className="text-[12px] text-blue-600 hover:text-blue-700 transition-colors"
                        >
                            View all →
                        </Link>
                    </div>

                    {txnLoading ? (
                        <div className="space-y-1">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <TransactionRowSkeleton key={i} />
                            ))}
                        </div>
                    ) : recentTransactions.length === 0 ? (
                        <EmptyState
                            title="No transactions yet"
                            description="Add your first transaction to get started."
                        />
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {recentTransactions.map((txn) => {
                                const iconBg =
                                    txn.category === 'pokok' ? 'bg-blue-50'
                                        : txn.category === 'sekunder' ? 'bg-purple-50'
                                            : 'bg-gray-50'

                                const dotColor =
                                    txn.category === 'pokok' ? '#3B82F6'
                                        : txn.category === 'sekunder' ? '#8B5CF6'
                                            : '#9CA3AF'

                                return (
                                    <div key={txn.id} className="flex items-center gap-3 py-2.5">
                                        <div className={`w-8 h-8 rounded-xl ${iconBg} flex items-center
                                    justify-center shrink-0`}>
                                            <span
                                                className="w-2 h-2 rounded-full"
                                                style={{ background: dotColor }}
                                            />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="text-[13px] font-medium text-gray-900 truncate">
                                                {txn.name}
                                            </p>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-[11px] text-gray-400">
                                                    {formatRelativeTime(txn.created_at)}
                                                </span>
                                                <span className="text-gray-200">·</span>
                                                <CategoryBadge category={txn.category} />
                                            </div>
                                        </div>

                                        <span className="text-[13px] font-medium text-red-500 shrink-0">
                                            −{formatRupiah(txn.amount)}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>

            <TransactionModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
            />
        </div>
    )
}

