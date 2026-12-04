import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'

function formatDate(value, options = {}) {
  if (!value) return ''
  return new Intl.DateTimeFormat(undefined, options).format(new Date(value))
}

function EmptyMessage({ children }) {
  return <p className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-500">{children}</p>
}

function SectionHeading({ eyebrow, title, to, linkLabel = 'View all', dark = false }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className={`mb-2 text-sm font-bold uppercase tracking-wider ${dark ? 'text-indigo-300' : 'text-indigo-600'}`}>{eyebrow}</p>}
        <h2 className={`text-2xl font-bold tracking-tight md:text-3xl ${dark ? 'text-white' : 'text-slate-950'}`}>{title}</h2>
      </div>
      {to && <Link to={to} className={`shrink-0 text-sm font-semibold ${dark ? 'text-indigo-300 hover:text-white' : 'text-indigo-700 hover:text-indigo-900'}`}>{linkLabel} →</Link>}
    </div>
  )
}

export default function Home() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get('/homepage')
      .then((response) => { if (active) setData(response.data) })
      .catch(() => { if (active) setError('We could not load the homepage right now. Please try again.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-10" aria-busy="true">
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-44 animate-pulse rounded-2xl bg-slate-200" />)}</div>
      </section>
    )
  }

  if (error) {
    return <section className="mx-auto max-w-6xl px-5 py-16"><div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">{error}</div></section>
  }

  const profile = data?.profile
  const branches = data?.branches || []
  const events = data?.events || []
  const sermons = data?.sermons || []
  const announcements = data?.announcements || []

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 py-8 md:py-12">
        <div className="relative overflow-hidden rounded-3xl bg-indigo-700 px-6 py-14 text-white md:px-12 md:py-20">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[48px] border-indigo-500/30" />
          <div className="relative max-w-3xl">
            <p className="mb-3 font-semibold text-indigo-200">{profile?.tagline || 'Welcome'}</p>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">{profile?.name || 'Church Connect'}</h1>
            {profile?.introduction
              ? <p className="mt-6 max-w-2xl text-lg leading-8 text-indigo-100">{profile.introduction}</p>
              : <p className="mt-6 max-w-2xl text-lg leading-8 text-indigo-100">Explore our branches, events, sermons, and latest church announcements.</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="rounded-lg bg-white px-5 py-3 font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50" to="/calendar">View calendar</Link>
              <Link className="rounded-lg border border-indigo-300 px-5 py-3 font-semibold hover:bg-indigo-600" to="/sermons">Browse sermons</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <SectionHeading eyebrow="What’s happening" title="Upcoming events" to="/events" />
        {events.length === 0 ? <EmptyMessage>No upcoming events are currently published.</EmptyMessage> : (
          <div className="grid gap-5 md:grid-cols-3">
            {events.map((event) => (
              <article key={event.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-indigo-600">{formatDate(event.startsAt, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                <h3 className="text-lg font-bold text-slate-950">{event.title}</h3>
                {event.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{event.description}</p>}
                <div className="mt-4 space-y-1 text-sm text-slate-500">
                  {event.branchName && <p>{event.branchName}</p>}
                  {event.location && <p>{event.location}</p>}
                  <p>{formatDate(event.startsAt, { hour: 'numeric', minute: '2-digit' })}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-4 bg-slate-100 py-12">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHeading eyebrow="Watch and listen" title="Latest sermons" to="/sermons" />
          {sermons.length === 0 ? <EmptyMessage>No sermons are currently published.</EmptyMessage> : (
            <div className="grid gap-5 md:grid-cols-3">
              {sermons.map((sermon) => (
                <article key={sermon.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {sermon.thumbnailUrl
                    ? <img src={sermon.thumbnailUrl} alt="" className="h-44 w-full object-cover" />
                    : <div className="flex h-44 items-center justify-center bg-indigo-100 text-4xl text-indigo-400" aria-hidden="true">♪</div>}
                  <div className="p-5">
                    {sermon.seriesName && <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">{sermon.seriesName}</p>}
                    <h3 className="mt-2 text-lg font-bold text-slate-950"><Link to={`/sermons/${sermon.id}`} className="hover:text-indigo-700">{sermon.title}</Link></h3>
                    <p className="mt-2 text-sm text-slate-500">{[sermon.speakerName, sermon.branchName].filter(Boolean).join(' · ')}</p>
                    {sermon.preachedAt && <p className="mt-1 text-sm text-slate-500">{formatDate(sermon.preachedAt, { year: 'numeric', month: 'long', day: 'numeric' })}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <SectionHeading eyebrow="Find your community" title="Church branches" to="/branches" />
        {branches.length === 0 ? <EmptyMessage>No active branches are currently listed.</EmptyMessage> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => (
              <Link key={branch.id} to={`/branches/${branch.id}`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
                <h3 className="text-lg font-bold text-slate-950">{branch.name}</h3>
                {[branch.address, branch.city, branch.country].filter(Boolean).join(', ') && <p className="mt-2 text-sm leading-6 text-slate-600">{[branch.address, branch.city, branch.country].filter(Boolean).join(', ')}</p>}
                {(branch.phone || branch.email) && <p className="mt-3 text-sm font-medium text-indigo-700">View branch details</p>}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="bg-slate-950 py-12 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[1.35fr_.65fr]">
          <div>
            <SectionHeading eyebrow="Latest news" title="Announcements" to="/announcements" dark />
            {announcements.length === 0 ? <EmptyMessage>No announcements are currently published.</EmptyMessage> : (
              <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900">
                {announcements.map((announcement) => (
                  <article key={announcement.id} className="p-5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-300">{announcement.branchName || 'Church-wide'} · {formatDate(announcement.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    <h3 className="text-lg font-bold">{announcement.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-300">{announcement.body}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside>
            <p className="mb-2 text-sm font-bold uppercase tracking-wider text-indigo-300">Contact</p>
            <h2 className="text-2xl font-bold">Get in touch</h2>
            <div className="mt-5 space-y-3 text-sm text-slate-300">
              {profile?.address && <p>{profile.address}</p>}
              {profile?.phone && <a className="block hover:text-white" href={`tel:${profile.phone}`}>{profile.phone}</a>}
              {profile?.email && <a className="block hover:text-white" href={`mailto:${profile.email}`}>{profile.email}</a>}
              {profile?.website && <a className="block hover:text-white" href={profile.website} target="_blank" rel="noreferrer">{profile.website}</a>}
              {!profile?.address && !profile?.phone && !profile?.email && !profile?.website && <p>Contact details have not been added yet.</p>}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
