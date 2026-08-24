import type { TrxCategory, BudgetPeriod } from '../types'

export const CATEGORY_CONFIG: Record<TrxCategory, {
    label: string
    color: string
    dotColor: string
}> = {
    pokok: {
        label: 'Pokok',
        color: 'bg-blue-50 text-blue-700',
        dotColor: 'bg-blue-500',
    },
    sekunder: {
        label: 'Sekunder',
        color: 'bg-purple-50 text-purple-700',
        dotColor: 'bg-purple-500',
    },
    lainnya: {
        label: 'Lainnya',
        color: 'bg-gray-100 text-gray-600',
        dotColor: 'bg-gray-400',
    },
}

export const PERIOD_CONFIG: Record<BudgetPeriod, {
    label: string
    shortLabel: string
}> = {
    daily: { label: 'Daily', shortLabel: 'Day' },
    weekly: { label: 'Weekly', shortLabel: 'Week' },
    monthly: { label: 'Monthly', shortLabel: 'Month' },
}

export function getBudgetColor(percentage: number): {
    bar: string
    text: string
    bg: string
} {
    if (percentage >= 100) return { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50' }
    if (percentage >= 80) return { bar: 'bg-yellow-400', text: 'text-yellow-600', bg: 'bg-yellow-50' }
    return { bar: 'bg-blue-500', text: 'text-blue-600', bg: 'bg-blue-50' }
}

// Add this alongside getBudgetColor
export function calcBudgetStats(spent: number, limit: number) {
    const percentage = limit > 0 ? (spent / limit) * 100 : 0
    const remaining = Math.max(limit - spent, 0)
    return { percentage, remaining }
}

export const API_PATHS = {
    auth: {
        login: '/auth/login',
        logout: '/auth/logout',
        refresh: '/auth/refresh',
    },
    users: {
        me: '/users/get/me'
    },
    transactions: {
        list: '/transaction',
        create: '/transaction',
        detail: (id: string) => `/transaction/${id}`,
        delete: (id: string) => `/transaction/${id}`,
        update: (id: string) => `/transaction/${id}`,
    },
    budgets: {
        list: '/budget',
        create: '/budget',
        status: '/budget/get/status',
        delete: (id: string) => `/budget/${id}`,
        update: (id: string) => `/budget/${id}`,
    },
    ai: {
        history: '/ai/history',
        ask: '/ai/ask',
    },
} as const

export const QUERY_KEYS = {
    auth: {
        me: ["auth", "me"] as const
    },
    transactions: {
        all: ['transactions'] as const,
        list: (page: number, category?: string, search?: string) =>
            ['transactions', 'list', page, category, search] as const,
    },
    budgets: {
        all: ['budgets'] as const,
        list: ['budgets', 'list'] as const,
        status: ['budgets', 'status'] as const,
    },
    history: ['ai', 'history'] as const,
} as const

export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
} as const

export const APP = {
    NAME: 'Finansial',
    DESCRIPTION: 'Personal Finance Tracker',
} as const

export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
    created_at: string
}

export interface AskResponse {
    answer: string
    intent: string
    created_at: string
}
