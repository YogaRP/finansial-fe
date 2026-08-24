import { Sidebar } from '#/components/layout/Sidebar'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_dashboardLayout')({
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div className="flex h-screen bg-[#F4F5F7] overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden min-w-0">
                <main className="flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
