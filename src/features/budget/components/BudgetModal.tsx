import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import { useCreateBudget, useUpdateBudget } from '../hooks/useBudget'
import { PERIOD_CONFIG } from '#/constant'
import { formatRupiah } from '#/lib/utils'
import type { Budget, BudgetPeriod } from '#/types'
import { toast } from '#/components/ui/toast'

interface Props {
    isOpen: boolean
    onClose: () => void
    // If editing an existing budget, pass it here
    // If creating new, pass null
    existingBudget?: Budget | null
    // Pre-select a period when opening from an empty slot card
    defaultPeriod?: BudgetPeriod
    // Which periods already have budgets — to disable in create mode
    existingPeriods: Set<BudgetPeriod>
}

const ALL_PERIODS: BudgetPeriod[] = ['daily', 'weekly', 'monthly']

const schema = z.object({
    period: z.enum(['daily', 'weekly', 'monthly']),
    limit: z.number()
        .min(1000, 'Minimum limit is Rp 1.000')
        .max(100_000_000, 'Maximum limit is Rp 100.000.000'),
})

type FormValues = z.infer<typeof schema>

export function BudgetModal({
    isOpen,
    onClose,
    existingBudget = null,
    defaultPeriod,
    existingPeriods,
}: Props) {
    const isEditing = existingBudget !== null

    const [selectedPeriod, setSelectedPeriod] = useState<BudgetPeriod | null>(
        existingBudget?.period ?? defaultPeriod ?? null
    )

    const create = useCreateBudget()
    const update = useUpdateBudget()

    const isPending = create.isPending || update.isPending

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            period: existingBudget?.period ?? defaultPeriod,
            limit: existingBudget?.limit ?? undefined,
        },
    })

    // Sync form when existingBudget changes (e.g. switching which card to edit)
    useEffect(() => {
        if (existingBudget) {
            setSelectedPeriod(existingBudget.period)
            setValue('period', existingBudget.period)
            setValue('limit', existingBudget.limit)
        } else if (defaultPeriod) {
            setSelectedPeriod(defaultPeriod)
            setValue('period', defaultPeriod)
        }
    }, [existingBudget, defaultPeriod, setValue])

    const limitValue = watch('limit')

    const handlePeriodSelect = (period: BudgetPeriod) => {
        setSelectedPeriod(period)
        setValue('period', period, { shouldValidate: true })
    }

    const handleClose = () => {
        reset()
        setSelectedPeriod(null)
        onClose()
    }

    const onSubmit = (data: FormValues) => {
        if (isEditing) {
            // Update existing budget
            update.mutate(
                { id: existingBudget!.id, limit: data.limit, period: data.period },
                {
                    onSuccess: () => {
                        toast.add({
                            type: "success",
                            description: `${PERIOD_CONFIG[data.period].label} budget updated`
                        })
                        handleClose()
                    },
                    onError: () => toast.add({
                        type: "error",
                        description: 'Failed to update budget'
                    })
                }
            )
        } else {
            // Create new budget
            create.mutate(
                { limit: data.limit, period: data.period },
                {
                    onSuccess: () => {
                        toast.add({
                            type: "success",
                            description: `${PERIOD_CONFIG[data.period].label} budget set`
                        })
                        handleClose()
                    },
                    onError: () => toast.add({
                        type: "error",
                        description: 'Failed to set budget'
                    })
                }
            )
        }
    }

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) handleClose() }}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

            {/* Modal */}
            <div className="relative w-full max-w-85 bg-white rounded-2xl
                      border border-gray-100 shadow-xl">

                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4
                        border-b border-gray-100">
                    <h2 className="text-[14px] font-medium text-gray-900">
                        {isEditing ? `Edit ${PERIOD_CONFIG[existingBudget!.period].label} budget` : 'Set budget'}
                    </h2>
                    <button
                        onClick={handleClose}
                        className="w-7 h-7 flex items-center justify-center rounded-lg
                       text-gray-400 hover:bg-gray-100 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="px-5 py-4 space-y-4">

                        {/* Period selector */}
                        <div>
                            <label className="block text-[12px] font-medium text-gray-600 mb-2">
                                Period
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {ALL_PERIODS.map((period) => {
                                    const alreadySet = existingPeriods.has(period) && !isEditing
                                    const isSelected = selectedPeriod === period
                                    const isDisabled = alreadySet && !isEditing

                                    return (
                                        <button
                                            key={period}
                                            type="button"
                                            disabled={isDisabled}
                                            onClick={() => !isDisabled && handlePeriodSelect(period)}
                                            className={`py-2 rounded-lg text-[12px] font-medium border
                                  transition-colors relative ${isSelected
                                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                    : isDisabled
                                                        ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed'
                                                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100 cursor-pointer'
                                                }`}
                                        >
                                            {PERIOD_CONFIG[period].label}
                                            {/* Small dot indicator for already-set periods in create mode */}
                                            {alreadySet && (
                                                <span className="absolute top-1 right-1 w-1.5 h-1.5
                                         rounded-full bg-blue-400" />
                                            )}
                                        </button>
                                    )
                                })}
                            </div>
                            <input type="hidden" {...register('period')} />
                            {errors.period && (
                                <p className="mt-1.5 text-[11px] text-red-500">
                                    {errors.period.message}
                                </p>
                            )}
                            {!isEditing && (
                                <p className="mt-1.5 text-[11px] text-gray-400">
                                    Periods with a blue dot already have a budget set.
                                </p>
                            )}
                        </div>

                        {/* Limit input */}
                        <div>
                            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">
                                Limit (Rp)
                            </label>
                            <input
                                {...register('limit', { valueAsNumber: true })}
                                type="number"
                                placeholder="e.g. 1000000"
                                className="w-full h-10.5 px-3.5 bg-gray-50 border border-gray-200
                           rounded-xl text-[13px] text-gray-900 outline-none
                           placeholder:text-gray-400
                           focus:border-blue-500 focus:bg-white
                           focus:ring-[3px] focus:ring-blue-500/10
                           transition-all [appearance:textfield]
                           [&::-webkit-outer-spin-button]:appearance-none
                           [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            {limitValue > 0 && !errors.limit && (
                                <p className="mt-1.5 text-[11px] text-gray-400">
                                    {formatRupiah(limitValue)}
                                </p>
                            )}
                            {errors.limit && (
                                <p className="mt-1.5 text-[11px] text-red-500">
                                    {errors.limit.message}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex gap-2.5 px-5 py-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex-1 h-10 border border-gray-200 rounded-xl text-[13px]
                         text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white
                         rounded-xl text-[13px] font-medium transition-colors
                         disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isPending
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update budget'
                                    : 'Save budget'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}