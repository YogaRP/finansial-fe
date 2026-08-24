import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import { useCreateTransaction } from '../hooks/useTransaction'
import { toast } from '#/components/ui/toast'
import { formatRupiah } from '#/lib/utils'

interface Props {
    isOpen: boolean
    onClose: () => void
}

const schema = z.object({
    name: z.string().min(1, 'Name is required'),
    category: z.enum(['pokok', 'sekunder', 'lainnya']),
    amount: z.number().positive()
})

type FormValues = z.infer<typeof schema>

export function TransactionModal({ isOpen, onClose }: Props) {
    const create = useCreateTransaction()

    const {
        watch,
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {},
    })

    const onSubmit = (data: FormValues) => {
        create.mutate(data, {
            onSuccess: () => {
                toast.add({
                    "type": "success",
                    "description": "Transaction added"
                })
                reset()
                onClose()
            },
            onError: () => {
                toast.add({
                    "type": "error",
                    "description": "Failed to add transaction"
                })
            },
        })
    }

    const handleClose = () => {
        reset()
        onClose()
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
            <div className="relative w-full max-w-95 bg-white rounded-2xl
                      border border-gray-100 shadow-xl">

                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4
                        border-b border-gray-100">
                    <h2 className="text-[14px] font-medium text-gray-900">
                        Add transaction
                    </h2>
                    <button
                        onClick={handleClose}
                        className="w-7 h-7 flex items-center justify-center rounded-lg
                       text-gray-400 hover:bg-gray-100 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="px-5 py-4 space-y-4">

                        {/* Name */}
                        <div>
                            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">
                                Name
                            </label>
                            <input
                                {...register('name')}
                                placeholder="Dinner at restaurant"
                                autoFocus
                                className="w-full h-10.5 px-3.5 bg-gray-50 border border-gray-200
                           rounded-xl text-[13px] text-gray-900 outline-none
                           placeholder:text-gray-400
                           focus:border-blue-500 focus:bg-white
                           focus:ring-[3px] focus:ring-blue-500/10
                           transition-all"
                            />
                            {errors.name && (
                                <p className="mt-1.5 text-[11px] text-red-500">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">
                                Category
                            </label>
                            <select
                                {...register('category')}
                                className="w-full h-10.5 px-3.5 bg-gray-50 border border-gray-200
                           rounded-xl text-[13px] text-gray-900 outline-none
                           focus:border-blue-500 focus:bg-white
                           focus:ring-[3px] focus:ring-blue-500/10
                           transition-all"
                            >
                                <option value="pokok">Pokok</option>
                                <option value="sekunder">Sekunder</option>
                                <option value="lainnya">Lainnya</option>
                            </select>
                            {errors.category && (
                                <p className="mt-1.5 text-[11px] text-red-500">
                                    {errors.category.message}
                                </p>
                            )}
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">
                                Amount
                            </label>
                            <input
                                {...register('amount', { valueAsNumber: true })}
                                type="number"
                                placeholder="50000"
                                className="w-full h-10.5 px-3.5 bg-gray-50 border border-gray-200
                           rounded-xl text-[13px] text-gray-900 outline-none
                           placeholder:text-gray-400
                           focus:border-blue-500 focus:bg-white
                           focus:ring-[3px] focus:ring-blue-500/10
                           transition-all"
                            />
                            {watch('amount') > 0 &&
                                <p className="mt-1.5 text-[11px] text-gray-400">
                                    {formatRupiah(watch('amount'))}
                                </p>
                            }
                            {errors.amount && (
                                <p className="mt-1.5 text-[11px] text-red-500">
                                    {errors.amount.message}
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
                            disabled={create.isPending}
                            className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white
                         rounded-xl text-[13px] font-medium transition-colors
                         disabled:opacity-50"
                        >
                            {create.isPending ? 'Saving...' : 'Save transaction'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}