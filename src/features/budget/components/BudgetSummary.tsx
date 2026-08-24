import { formatRupiah } from '#/lib/utils'
import { calcBudgetStats } from '#/constant'
import type { Budget, BudgetStatus } from '#/types'

interface Props {
    budget: Budget
    status: BudgetStatus
}

export function BudgetSummary({ budget, status }: Props) {
    const { percentage } = calcBudgetStats(status.spent, budget.limit)
    const isOver = status.spent > budget.limit
    const diff = Math.abs(budget.limit - status.spent)

    return (
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3
                      border-b border-gray-50">
                <span className="text-[13px] text-gray-500 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gray-300" />
                    Monthly limit
                </span>
                <span className="text-[13px] font-medium text-gray-900">
                    {formatRupiah(budget.limit)}
                </span>
            </div>

            <div className="flex items-center justify-between px-4 py-3
                      border-b border-gray-50">
                <span className="text-[13px] text-gray-500 flex items-center gap-2">
                    <span
                        className="w-2 h-2 rounded-full"
                        style={{
                            background: percentage >= 100 ? '#ef4444'
                                : percentage >= 80 ? '#f59e0b'
                                    : '#22c55e'
                        }}
                    />
                    Total spent
                </span>
                <span
                    className="text-[13px] font-medium"
                    style={{ color: percentage >= 100 ? '#ef4444' : '#111827' }}
                >
                    {formatRupiah(status.spent)}
                </span>
            </div>

            <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[13px] text-gray-500 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gray-300" />
                    {isOver ? 'Over budget by' : 'Remaining'}
                </span>
                <span
                    className="text-[13px] font-medium"
                    style={{ color: isOver ? '#ef4444' : '#16a34a' }}
                >
                    {isOver ? '+' : ''}{formatRupiah(diff)}
                </span>
            </div>
        </div>
    )
}