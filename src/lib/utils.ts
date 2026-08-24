import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// formatRupiah — consistent IDR formatting across all pages
// Usage: formatRupiah(50000) → "Rp 50.000"
// Usage: formatRupiah(1500000) → "Rp 1.500.000"
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// formatDate — consistent date display
// Usage: formatDate('2025-01-06') → "6 Jan 2025"
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

// formatDateInput — converts date to YYYY-MM-DD for <input type="date">
// Usage: formatDateInput(new Date()) → "2025-01-06"
export function formatDateInput(date: Date = new Date()): string {
  return date.toISOString().split('T')[0]
}

// formatRelativeTime — human readable time difference
// Usage: formatRelativeTime('2025-01-06T10:00:00') → "2 hours ago"
export function formatRelativeTime(date: string): string {
  const diff = Date.now() - new Date(date).getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (minutes > 0) return `${minutes} min ago`
  return 'just now'
}

// truncate — shorten long strings with ellipsis
// Usage: truncate('makan siang di warung padang', 20) → "makan siang di waru..."
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength) + '...'
}

// parseQuickEntry — mirrors the backend parser for live preview
// Usage: parseQuickEntry('pokok makan 50000')
//        → { category: 'pokok', description: 'makan', amount: 50000 }
export function parseQuickEntry(input: string): {
  category: string | null
  description: string
  amount: number | null
} {
  const CATEGORIES = ['pokok', 'sekunder', 'lainnya']
  const parts = input.trim().split(/\s+/)

  if (parts.length < 2) {
    return { category: null, description: input, amount: null }
  }

  const lastToken = parts[parts.length - 1]
  const amount = parseFloat(lastToken.replace(/[.,]/g, ''))

  if (isNaN(amount)) {
    return { category: null, description: input, amount: null }
  }

  const firstWord = parts[0].toLowerCase()
  const hasCategory = CATEGORIES.includes(firstWord)

  const descParts = hasCategory
    ? parts.slice(1, parts.length - 1)
    : parts.slice(0, parts.length - 1)

  return {
    category: hasCategory ? firstWord : 'lainnya',
    description: descParts.join(' '),
    amount,
  }
}