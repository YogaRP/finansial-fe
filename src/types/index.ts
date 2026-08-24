export interface LoginResponse {
    access_token: string
    user: {
        id: string
        email: string
    }
}

export type TrxCategory = 'pokok' | 'sekunder' | 'lainnya'
export type BudgetPeriod = 'daily' | 'weekly' | 'monthly'

export interface CreateBudgetRequest {
    limit: number,
    period: BudgetPeriod
}

export interface CreateTransactionRequest {
    name: string,
    category: TrxCategory,
    amount: number
}

export interface Transaction {
    id: string
    user_id: string
    category: TrxCategory
    amount: number
    name: string
    created_at: string
    updated_at: string
}

export interface Budget {
    id: string
    user_id: string
    limit: number
    period: BudgetPeriod
    created_at: string
    updated_at: string
}

export interface BudgetStatus {
    id: string
    period: BudgetPeriod
    limit: number
    spent: number
}

export interface PaginateMeta {
    page: number
    limit: number
    total: number
    total_pages: number
    has_next: boolean
    has_prev: boolean
}

export interface APIResponse<T> {
    success: boolean
    message: string
    data: T
}

export interface PaginatedAPIResponse<T> {
    success: boolean
    message: string
    data: T[]
    meta: PaginateMeta
}