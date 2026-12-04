import { Outlet, Link } from 'react-router-dom'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4" aria-label="Primary navigation">
          <Link to="/" className="text-lg font-bold text-indigo-700 md:text-xl">Church Connect</Link>
          <div className="flex items-center gap-3 text-xs font-medium md:gap-5 md:text-sm">
            <Link className="hover:text-indigo-700" to="/branches">Branches</Link>
            <Link className="hover:text-indigo-700" to="/calendar">Calendar</Link>
            <Link className="hover:text-indigo-700" to="/sermons">Sermons</Link>
            <Link className="hidden rounded-lg border border-indigo-200 px-3 py-2 text-indigo-700 sm:inline-flex" to="/login">Admin login</Link>
          </div>
        </nav>
      </header>
      <main><Outlet /></main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Church Connect</p>
          <nav className="flex gap-4" aria-label="Footer navigation">
            <Link className="hover:text-indigo-700" to="/about">About</Link>
            <Link className="hover:text-indigo-700" to="/announcements">Announcements</Link>
            <Link className="hover:text-indigo-700" to="/login">Admin login</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
