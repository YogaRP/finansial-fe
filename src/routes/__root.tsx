import { Outlet, createRootRoute, redirect } from '@tanstack/react-router'

import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import '../styles.css'
import { isLoggedIn, setToken } from '#/lib/auth_token'
import axios from 'axios'

export const Route = createRootRoute({

  component: RootComponent,
  beforeLoad: async ({ location }) => {
    if (location.pathname === '/') {
      throw redirect({ to: '/auth/login' })
    }

    const onAuthPage = location.pathname.startsWith('/auth')

    // If not logged in (memory cleared on refresh), try to restore session
    // via the httpOnly cookie before making any redirect decision
    if (!isLoggedIn()) {
      try {
        const res = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        )
        // Cookie was valid — restore access token in memory
        setToken(res.data.data.access_token)
      } catch {
        // Cookie missing or expired — not logged in for real
        if (!onAuthPage) {
          throw redirect({ to: '/auth/login' })
        }
        return // on auth page already, let it render
      }
    }

    // At this point isLoggedIn() is true (either was already, or just restored)
    if (onAuthPage) {
      throw redirect({ to: '/dashboard' })
    }
  },
})

function RootComponent() {
  return (
    <>
      <Outlet />
      <TanStackDevtools
        config={{
          position: 'bottom-right',
        }}
        plugins={[
          {
            name: 'TanStack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
    </>
  )
}
