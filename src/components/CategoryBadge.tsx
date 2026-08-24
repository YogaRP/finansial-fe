import { CATEGORY_CONFIG } from "#/constant"
import { cn } from "#/lib/utils"
import type { TrxCategory } from "#/types"

// Category badge — uses CATEGORY_CONFIG so colors are always consistent
interface CategoryBadgeProps {
    category: TrxCategory
    className?: string
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
    const config = CATEGORY_CONFIG[category]

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
                config.color,
                className
            )}
        >
            <span className={cn('w-1.5 h-1.5 rounded-full', config.dotColor)} />
            {config.label}
        </span>
    )
}