import { useLogin } from '#/features/auth/login/hooks/useLogin'
import { Link } from '@tanstack/react-router'
import {
    LayoutDashboard,
    ArrowLeftRight,
    Wallet,
    Bot,
    Layers,
    LogOut,
} from 'lucide-react'

const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/transaction', label: 'Transactions', icon: ArrowLeftRight },
    { to: '/budget', label: 'Budgets', icon: Wallet },
    { to: '/ai', label: 'Ask AI', icon: Bot },
]

export function Sidebar() {
    const { user, logout } = useLogin()
    // const user = getMe

    const initials = user?.email[0]

    return (
        <aside className="w-55 shrink-0 flex flex-col bg-white border-r border-gray-100">

            {/* Logo */}
            <div className="flex items-center gap-2.5 px-4 py-5 border-b border-gray-100">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-white" />
                </div>
                <span className="text-[15px] font-medium text-gray-900">Finansial</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-2 space-y-0.5">
                <p className="text-[11px] text-gray-400 uppercase tracking-wide px-2 pt-2 pb-1">
                    Main Menu
                </p>
                {navItems.map(({ to, label, icon: Icon }) => (
                    <Link
                        key={to}
                        to={to}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px]
                       text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
                        activeProps={{
                            className: 'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] bg-blue-50 text-blue-700 font-medium'
                        }}
                    >
                        <Icon className="w-4 h-4 shrink-0" />
                        {label}
                    </Link>
                ))}
            </nav>

            {/* User row */}
            <div className="p-2 border-t border-gray-100">
                <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg
                        hover:bg-gray-50 cursor-pointer transition-colors group">
                    <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center
                          justify-center text-[11px] font-medium text-blue-700 shrink-0">
                        {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-gray-900 truncate">
                            {user?.email ?? 'User'}
                        </p>
                        <p className="text-[11px] text-gray-400">Personal</p>
                    </div>
                    <button
                        onClick={() => logout.mutate()}
                        className="opacity-0 group-hover:opacity-100 transition-opacity
                       p-1 rounded hover:bg-gray-100"
                        aria-label="Logout"
                    >
                        <LogOut className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                </div>
            </div>
        </aside>
    )
}