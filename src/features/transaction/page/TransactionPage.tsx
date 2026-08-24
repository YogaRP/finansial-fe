import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { TrxCategory } from '#/types'
import { useDeleteTransaction, useTransactions } from '../hooks/useTransaction'
import { TransactionTable } from '../components/TransactionTable'
import { TransactionModal } from '../components/TransactionModal'
import { toast } from '#/components/ui/toast'
import { ConfirmDialog } from '#/components/ConfirmDialog'

export default function TransactionsPage() {
    const [page, setPage] = useState(1)
    const [category, setCategory] = useState<TrxCategory | undefined>()
    const [search, setSearch] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const { data, isLoading } = useTransactions(page, category, search)
    const deleteTransaction = useDeleteTransaction()


    const handleConfirmDelete = () => {
        if (!deletingId) return
        deleteTransaction.mutate(deletingId, {
            onSuccess: () => {
                toast.add({
                    type: "success",
                    description: 'Transaction deleted'
                })
                setDeletingId(null)
            },
            onError: () => {
                toast.add({
                    type: "error",
                    description: 'Failed to delete transaction'
                })
                setDeletingId(null)
            },
        })
    }

    const categories: { label: string; value: TrxCategory | undefined }[] = [
        { label: 'All', value: undefined },
        { label: 'Pokok', value: 'pokok' },
        { label: 'Sekunder', value: 'sekunder' },
        { label: 'Lainnya', value: 'lainnya' },
    ]

    return (
        <div className="p-6 space-y-5">

            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-[17px] font-medium text-gray-900">Transactions</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-1.5 h-[34px] px-3.5 bg-blue-600
                     hover:bg-blue-700 text-white rounded-lg text-[13px]
                     font-medium transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Add transaction
                </button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
                {/* Search */}
                <div className="relative flex-1 max-w-xs">
                    <svg
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400"
                        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                    >
                        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                    </svg>
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search transactions..."
                        className="w-full h-[34px] pl-8 pr-3 bg-white border border-gray-200
                       rounded-lg text-[13px] text-gray-900 outline-none
                       placeholder:text-gray-400 focus:border-blue-500
                       focus:ring-[3px] focus:ring-blue-500/10 transition-all"
                    />
                </div>

                {/* Category tabs */}
                <div className="flex items-center gap-1.5">
                    {categories.map(({ label, value }) => {
                        const isActive = category === value
                        const activeStyle =
                            value === 'pokok' ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : value === 'sekunder' ? 'bg-purple-50 text-purple-700 border-purple-200'
                                    : value === 'lainnya' ? 'bg-gray-100 text-gray-700 border-gray-300'
                                        : 'bg-blue-50 text-blue-700 border-blue-200'

                        return (
                            <button
                                key={label}
                                onClick={() => { setCategory(value); setPage(1) }}
                                className={`h-[34px] px-3 rounded-full text-[12px] font-medium
                            border transition-colors ${isActive
                                        ? activeStyle
                                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                {label}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Table */}
            <TransactionTable
                data={data?.data ?? []}
                isLoading={isLoading}
                meta={data?.meta}
                page={page}
                onPageChange={setPage}
                onDelete={(id) => setDeletingId(id)}
            />

            {/* Add modal */}
            <TransactionModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
            />

            <ConfirmDialog
                isOpen={!!deletingId}
                onClose={() => setDeletingId(null)}
                onConfirm={handleConfirmDelete}
                isLoading={deleteTransaction.isPending}
                title="Delete transaction?"
                description="This will permanently delete this transaction. This action cannot be undone."
                confirmLabel="Delete transaction"
            />
        </div>
    )
}