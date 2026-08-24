import {
    flexRender,
    createColumnHelper,
    tableFeatures,
    useTable,
} from '@tanstack/react-table'
import { Trash2 } from 'lucide-react'
import { formatRupiah, formatDate } from '#/lib/utils'
import { cn } from '#/lib/utils'
import type { Transaction, PaginateMeta } from '#/types'
import { TransactionRowSkeleton } from '#/components/Skeleton'
import { EmptyState } from '#/components/EmptyState'
import { CategoryBadge } from '#/components/CategoryBadge'

interface Props {
    data: Transaction[]
    isLoading: boolean
    meta?: PaginateMeta
    page: number
    onPageChange: (page: number) => void
    onDelete: (id: string) => void
}

const features = tableFeatures({})

const columnHelper = createColumnHelper<typeof features, Transaction>()

export function TransactionTable({
    data,
    isLoading,
    meta,
    page,
    onPageChange,
    onDelete,
}: Props) {

    const columns = columnHelper.columns([
        columnHelper.accessor('name', {
            header: 'Description',
            cell: (info) => {
                const txn = info.row.original
                const dotColor =
                    txn.category === 'pokok' ? 'bg-blue-500'
                        : txn.category === 'sekunder' ? 'bg-purple-500'
                            : 'bg-gray-400'

                return (
                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                        <div className="min-w-0">
                            <p className="text-[13px] font-medium text-gray-900 truncate">
                                {info.getValue()}
                            </p>
                        </div>
                    </div>
                )
            },
        }),
        columnHelper.accessor('category', {
            header: 'Category',
            cell: (info) => <CategoryBadge category={info.getValue()} />,
        }),
        columnHelper.accessor('created_at', {
            header: 'Date',
            cell: (info) => (
                <span className="text-[12px] text-gray-500">
                    {formatDate(info.getValue())}
                </span>
            ),
        }),
        columnHelper.accessor('amount', {
            header: 'Amount',
            cell: (info) => (
                <div className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-medium text-red-500">
                        −{formatRupiah(info.getValue())}
                    </span>
                    <button
                        onClick={() => onDelete(info.row.original.id)}
                        className="w-6 h-6 flex items-center justify-center rounded-md
                       border border-gray-200 text-gray-400
                       hover:bg-red-50 hover:text-red-500 hover:border-red-200
                       transition-colors opacity-0 group-hover/row:opacity-100"
                        aria-label="Delete transaction"
                    >
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            ),
        }),
    ])

    const table = useTable({
        key: 'finansial-table',
        data,
        features,
        columns,
    })

    return (
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">

            {/* Table */}
            <table className="w-full border-collapse">
                <thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id} className="border-b border-gray-100 bg-gray-50/50">
                            {headerGroup.headers.map((header) => (
                                <th
                                    key={header.id}
                                    className="px-4 py-2.5 text-left text-[11px] font-medium
                             text-gray-400 uppercase tracking-wide"
                                >
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>

                <tbody className="divide-y divide-gray-50">
                    {isLoading ? (
                        // Skeleton rows
                        Array.from({ length: 5 }).map((_, i) => (
                            <tr key={i}>
                                <td colSpan={4} className="px-4">
                                    <TransactionRowSkeleton />
                                </td>
                            </tr>
                        ))
                    ) : table.getRowModel().rows.length === 0 ? (
                        <tr>
                            <td colSpan={4}>
                                <EmptyState
                                    title="No transactions found"
                                    description="Try adjusting your filters or add a new transaction."
                                    className="py-12"
                                />
                            </td>
                        </tr>
                    ) : (
                        table.getRowModel().rows.map((row) => (
                            <tr
                                key={row.id}
                                className="group/row hover:bg-gray-50/50 transition-colors"
                            >
                                {row.getAllCells().map((cell) => (
                                    <td key={cell.id} className="px-4 py-3">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* Pagination */}
            {meta && (
                <div className="flex items-center justify-between px-4 py-3
                        border-t border-gray-100">
                    <span className="text-[12px] text-gray-400">
                        Showing {
                            (page - 1) * meta.limit! + 1
                        } – {
                            Math.min(page * meta?.limit, meta?.total)
                        } of {meta.total} transactions
                    </span>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => onPageChange(page - 1)}
                            disabled={!meta.has_prev}
                            className="h-7 px-3 text-[12px] border border-gray-200 rounded-lg
                         text-gray-500 hover:bg-gray-50 disabled:opacity-40
                         disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>

                        {/* Page numbers */}
                        {Array.from({ length: Math.min(meta.total_pages, 5) }, (_, i) => {
                            const pageNum = i + 1
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => onPageChange(pageNum)}
                                    className={cn(
                                        'h-7 w-7 text-[12px] rounded-lg transition-colors',
                                        pageNum === page
                                            ? 'bg-blue-600 text-white border border-blue-600'
                                            : 'border border-gray-200 text-gray-500 hover:bg-gray-50'
                                    )}
                                >
                                    {pageNum}
                                </button>
                            )
                        })}

                        <button
                            onClick={() => onPageChange(page + 1)}
                            disabled={!meta.has_next}
                            className="h-7 px-3 text-[12px] border border-gray-200 rounded-lg
                         text-gray-500 hover:bg-gray-50 disabled:opacity-40
                         disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}