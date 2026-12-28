import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useResolvedTheme } from '@/features/theme/useResolvedTheme'
import { applyTheme } from '@/lib/theme'
import { router } from '@/routes'

export default function App() {
  const resolved = useResolvedTheme()

  // Runs on startup (a no-op, the inline script already applied it),
  // when the user picks a theme, and when the OS setting changes.
  useEffect(() => {
    applyTheme(resolved)
  }, [resolved])

  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="bottom-right" theme={resolved} />
    </>
  )
}