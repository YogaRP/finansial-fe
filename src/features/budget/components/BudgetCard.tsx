import { Trash2, Pencil } from 'lucide-react'
import { formatRupiah } from '#/lib/utils'
import { getBudgetColor, calcBudgetStats, PERIOD_CONFIG } from '#/constant'
import { cn } from '#/lib/utils'
import type { Budget, BudgetStatus } from '#/types'

interface Props {
    budget: Budget
    status?: BudgetStatus
    onEdit: () => void
    onDelete: () => void
}

export function BudgetCard({ budget, status, onEdit, onDelete }: Props) {
    const spent = status?.spent ?? 0
    const { percentage } = calcBudgetStats(spent, budget.limit)
    const color = getBudgetColor(percentage)
    const periodConf = PERIOD_CONFIG[budget.period]

    return (
        <div className="group bg-white border border-gray-100 rounded-xl p-5">

            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div>
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide mb-1">
                        {periodConf.label}
                    </p>
                    <p className="text-[22px] font-medium text-gray-900 leading-tight">
                        {formatRupiah(budget.limit)}
                    </p>
                </div>

                {/* Actions — show on group hover */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                        onClick={onEdit}
                        className="w-6.5 h-6.5 flex items-center justify-center rounded-lg
                       border border-gray-200 text-gray-400 cursor-pointer
                       hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200
                       transition-colors"
                        aria-label={`Edit ${periodConf.label} budget`}
                    >
                        <Pencil className="w-3 h-3" />
                    </button>
                    <button
                        onClick={onDelete}
                        className="w-6.5 h-6.5 flex items-center justify-center rounded-lg
                       border border-gray-200 text-gray-400 cursor-pointer
                       hover:bg-red-50 hover:text-red-500 hover:border-red-200
                       transition-colors"
                        aria-label={`Delete ${periodConf.label} budget`}
                    >
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
                <div
                    className={cn('h-full rounded-full transition-all', color.bar)}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                />
            </div>

            {/* Meta */}
            <div className="flex items-center justify-between">
                <span className="text-[12px] text-gray-400">
                    {formatRupiah(spent)} spent
                </span>
                <span className={cn('text-[12px] font-medium', color.text)}>
                    {Math.round(percentage)}%
                </span>
            </div>
        </div>
    )
}