import { NavLink, Outlet } from 'react-router-dom'

const links = [
  ['Dashboard', '/admin'], ['Branches', '/admin/branches'], ['Events', '/admin/events'],
  ['Sermons', '/admin/sermons'], ['Announcements', '/admin/announcements'],
  ['Users & Roles', '/admin/users'], ['Facebook', '/admin/facebook'],
]

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-slate-900 px-5 py-6 text-white">
        <h1 className="mb-8 text-lg font-bold">Church Connect</h1>
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Admin navigation">
          {links.map(([label, path]) => (
            <NavLink key={path} to={path} end={path === '/admin'} className={({ isActive }) => `rounded px-3 py-2 text-sm ${isActive ? 'bg-indigo-600' : 'hover:bg-slate-800'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="p-6 md:p-10"><Outlet /></main>
    </div>
  )
}
