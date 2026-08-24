import { AlertTriangle, Trash2 } from 'lucide-react'
import { cn } from '#/lib/utils'

interface Props {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    title: string
    description: string
    confirmLabel?: string
    variant?: 'danger' | 'warning'
    isLoading?: boolean
}

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmLabel = 'Delete',
    variant = 'danger',
    isLoading = false,
}: Props) {
    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

            {/* Dialog */}
            <div className="relative w-full max-w-[320px] bg-white rounded-2xl
                      border border-gray-100 shadow-xl">
                <div className="px-5 pt-5 pb-4">

                    {/* Icon */}
                    <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center mb-4',
                        variant === 'danger' ? 'bg-red-50' : 'bg-yellow-50'
                    )}>
                        {variant === 'danger'
                            ? <Trash2 className="w-5 h-5 text-red-500" />
                            : <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        }
                    </div>

                    {/* Text */}
                    <h2 className="text-[14px] font-medium text-gray-900 mb-1.5">
                        {title}
                    </h2>
                    <p className="text-[13px] text-gray-500 leading-relaxed">
                        {description}
                    </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 px-5 pb-5">
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="flex-1 h-10 border border-gray-200 rounded-xl
                       text-[13px] text-gray-600 hover:bg-gray-50
                       transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={cn(
                            'flex-1 h-10 rounded-xl text-[13px] font-medium text-white',
                            'transition-colors disabled:opacity-50',
                            variant === 'danger'
                                ? 'bg-red-500 hover:bg-red-600'
                                : 'bg-yellow-500 hover:bg-yellow-600'
                        )}
                    >
                        {isLoading ? 'Deleting...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}