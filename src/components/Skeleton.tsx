import { cn } from "#/lib/utils"

interface SkeletonProps {
    className?: string
}

// Skeleton loading placeholder — use instead of "Loading..." text
// Usage: <Skeleton className="h-4 w-24" /> for inline
//        <Skeleton className="h-20 w-full" /> for card
export function Skeleton({ className }: SkeletonProps) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-lg bg-gray-100',
                className
            )}
        />
    )
}

// Pre-built skeleton for stat cards on dashboard
export function StatCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <Skeleton className="h-3 w-20 mb-3" />
            <Skeleton className="h-7 w-32" />
        </div>
    )
}

// Pre-built skeleton for transaction list rows
export function TransactionRowSkeleton() {
    return (
        <div className="flex items-center gap-3 py-3 px-4">
            <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
            <div className="flex-1">
                <Skeleton className="h-3.5 w-32 mb-1.5" />
                <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-4 w-16" />
        </div>
    )
}