import { Outlet, Link } from 'react-router-dom'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4" aria-label="Primary navigation">
          <Link to="/" className="text-xl font-bold text-indigo-700">Church Connect</Link>
          <div className="flex gap-5 text-sm font-medium">
            <Link to="/branches">Branches</Link>
            <Link to="/calendar">Calendar</Link>
            <Link to="/sermons">Sermons</Link>
            <Link to="/login">Admin Login</Link>
          </div>
        </nav>
      </header>
      <main><Outlet /></main>
      <footer className="mt-16 border-t border-slate-200 bg-white px-5 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Church Connect
      </footer>
    </div>
  )
}
