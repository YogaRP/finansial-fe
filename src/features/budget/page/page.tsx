import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useBudgets, useBudgetStatus, useDeleteBudget } from '../hooks/useBudget'
import { BudgetCard } from '../components/BudgetCard'
import { BudgetModal } from '../components/BudgetModal'
import { BudgetSummary } from '../components/BudgetSummary'
import { EmptyState } from '#/components/EmptyState'
import { Skeleton } from '#/components/Skeleton'
import type { Budget, BudgetPeriod } from '#/types'
import { toast } from '#/components/ui/toast'
import { ConfirmDialog } from '#/components/ConfirmDialog'
import { PERIOD_CONFIG } from '#/constant'


const ALL_PERIODS: BudgetPeriod[] = ['daily', 'weekly', 'monthly']

export default function BudgetPage() {
    const [showModal, setShowModal] = useState(false)
    const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
    const [defaultPeriod, setDefaultPeriod] = useState<BudgetPeriod | undefined>()
    const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null)

    const { data: budgets, isLoading: budgetsLoading } = useBudgets()
    const { data: statuses, isLoading: statusesLoading } = useBudgetStatus()
    const deleteBudget = useDeleteBudget()

    const isLoading = budgetsLoading || statusesLoading

    const existingPeriods = new Set(budgets?.map((b) => b.period) ?? [])

    const budgetsWithStatus = budgets?.map((budget) => ({
        budget,
        status: statuses?.find((s) => s.id === budget.id),
    })) ?? []

    const handleConfirmDelete = () => {
        if (!deletingBudget) return
        deleteBudget.mutate(deletingBudget.id, {
            onSuccess: () => {
                toast.add({
                    type: "success",
                    description: 'Budget removed'
                })
                setDeletingBudget(null)
            },
            onError: () => {
                toast.add({
                    type: "error",
                    description: 'Failed to remove budget'
                })
                setDeletingBudget(null)
            },
        })
    }

    // Open modal for editing an existing budget
    const handleEdit = (budget: Budget) => {
        setEditingBudget(budget)
        setDefaultPeriod(undefined)
        setShowModal(true)
    }

    // Open modal for creating — optionally pre-select a period
    const handleCreate = (period?: BudgetPeriod) => {
        setEditingBudget(null)
        setDefaultPeriod(period)
        setShowModal(true)
    }

    const handleModalClose = () => {
        setShowModal(false)
        setEditingBudget(null)
        setDefaultPeriod(undefined)
    }

    const monthlyBudget = budgets?.find((b) => b.period === 'monthly')
    const monthlyStatus = statuses?.find((s) => s.id === monthlyBudget?.id)

    return (
        <div className="p-6 space-y-5">

            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-[17px] font-medium text-gray-900">Budgets</h1>
                <button
                    onClick={() => handleCreate()}
                    className="flex items-center gap-1.5 h-8.5 px-3.5 bg-blue-600
                     hover:bg-blue-700 text-white rounded-lg text-[13px]
                     font-medium transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Set budget
                </button>
            </div>

            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">
                Active budgets
            </p>

            {/* Cards */}
            {isLoading ? (
                <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white border border-gray-100 rounded-xl p-5">
                            <Skeleton className="h-3 w-16 mb-2" />
                            <Skeleton className="h-7 w-32 mb-4" />
                            <Skeleton className="h-1.5 w-full rounded-full mb-2" />
                            <div className="flex justify-between">
                                <Skeleton className="h-3 w-24" />
                                <Skeleton className="h-3 w-8" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : budgetsWithStatus.length === 0 ? (
                <EmptyState
                    title="No budgets set"
                    description="Set a spending limit to track how much you spend each day, week, or month."
                    action={
                        <button
                            onClick={() => handleCreate()}
                            className="flex items-center gap-1.5 h-8.5 px-3.5 bg-blue-600
                         hover:bg-blue-700 text-white rounded-lg text-[13px]
                         font-medium transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Set your first budget
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-3 gap-3">
                    {/* Existing budgets — ordered daily, weekly, monthly */}
                    {ALL_PERIODS.filter((p) => existingPeriods.has(p)).map((period) => {
                        const item = budgetsWithStatus.find((b) => b.budget.period === period)
                        if (!item) return null
                        return (
                            <BudgetCard
                                key={item.budget.id}
                                budget={item.budget}
                                status={item.status}
                                onEdit={() => handleEdit(item.budget)}
                                onDelete={() => setDeletingBudget(item.budget)}
                            />
                        )
                    })}

                    {/* Empty slots for missing periods */}
                    {ALL_PERIODS.filter((p) => !existingPeriods.has(p)).map((period) => (
                        <button
                            key={period}
                            onClick={() => handleCreate(period)}
                            className="bg-white border border-dashed border-gray-200 rounded-xl p-5
                         flex flex-col items-center justify-center gap-2 min-h-35
                         hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center
                              justify-center text-gray-400">
                                <Plus className="w-4 h-4" />
                            </div>
                            <span className="text-[13px] text-gray-400 capitalize">
                                Set {period} budget
                            </span>
                        </button>
                    ))}
                </div>
            )}

            {/* Monthly summary */}
            {monthlyBudget && monthlyStatus && (
                <>
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide mt-2">
                        This month at a glance
                    </p>
                    <BudgetSummary budget={monthlyBudget} status={monthlyStatus} />
                </>
            )}

            <BudgetModal
                isOpen={showModal}
                onClose={handleModalClose}
                existingBudget={editingBudget}
                defaultPeriod={defaultPeriod}
                existingPeriods={existingPeriods}
            />

            <ConfirmDialog
                isOpen={!!deletingBudget}
                onClose={() => setDeletingBudget(null)}
                onConfirm={handleConfirmDelete}
                isLoading={deleteBudget.isPending}
                title="Remove budget?"
                description={`This will remove your ${deletingBudget ? PERIOD_CONFIG[deletingBudget.period].label.toLowerCase() : ''} budget limit. Your transactions won't be affected.`}
                confirmLabel="Remove budget"
            />
        </div>
    )
}