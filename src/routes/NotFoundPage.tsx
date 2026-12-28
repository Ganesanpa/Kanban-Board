import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <Link
        to="/dashboard"
        className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
      >
        Go to dashboard
      </Link>
    </section>
  )
}