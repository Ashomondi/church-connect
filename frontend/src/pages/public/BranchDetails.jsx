import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../services/api'

function formatDate(value, options = {}) {
  if (!value) return ''
  return new Intl.DateTimeFormat(undefined, options).format(new Date(value))
}

export default function BranchDetails() {
  const { branchId } = useParams()
  const [branch, setBranch] = useState(null)
  const [events, setEvents] = useState([])
  const [sermons, setSermons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      api.get(`/branches/${branchId}`),
      api.get(`/branches/${branchId}/events`),
      api.get(`/branches/${branchId}/sermons`),
    ]).then(([branchResponse, eventResponse, sermonResponse]) => {
      if (!active) return
      setBranch(branchResponse.data)
      setEvents(eventResponse.data.data || [])
      setSermons(sermonResponse.data.data || [])
    }).catch(() => { if (active) setError('We could not load this branch right now.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [branchId])

  if (loading) return <section className="mx-auto max-w-6xl px-5 py-12"><div className="h-64 animate-pulse rounded-3xl bg-slate-200" /></section>
  if (error) return <section className="mx-auto max-w-6xl px-5 py-12"><div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error}</div></section>

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 py-12">
        <Link to="/branches" className="text-sm font-semibold text-indigo-700">← All branches</Link>
        <div className="mt-5 rounded-3xl bg-indigo-700 px-6 py-10 text-white md:px-10">
          <p className="text-sm font-semibold text-indigo-200">Church branch</p>
          <h1 className="mt-2 text-4xl font-bold">{branch?.name}</h1>
          {branch?.description && <p className="mt-5 max-w-3xl text-lg leading-8 text-indigo-100">{branch.description}</p>}
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Location</h2><p className="mt-2 text-sm leading-6 text-slate-600">{[branch?.address, branch?.city, branch?.country].filter(Boolean).join(', ') || 'Location details coming soon'}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Contact</h2>{branch?.phone && <a className="mt-2 block text-sm text-indigo-700" href={`tel:${branch.phone}`}>{branch.phone}</a>}{branch?.email && <a className="mt-2 block text-sm text-indigo-700" href={`mailto:${branch.email}`}>{branch.email}</a>}{!branch?.phone && !branch?.email && <p className="mt-2 text-sm text-slate-500">Contact details coming soon</p>}</div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="mb-5 text-2xl font-bold">Upcoming events</h2>
        {events.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No upcoming events are published for this branch.</p> : <div className="grid gap-5 md:grid-cols-3">{events.map((event) => <article key={event.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold uppercase text-indigo-600">{formatDate(event.startsAt, { weekday: 'short', month: 'short', day: 'numeric' })}</p><h3 className="mt-2 font-bold">{event.title}</h3>{event.location && <p className="mt-2 text-sm text-slate-500">{event.location}</p>}</article>)}</div>}
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8 pb-16">
        <h2 className="mb-5 text-2xl font-bold">Latest sermons</h2>
        {sermons.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No sermons are published for this branch.</p> : <div className="grid gap-5 md:grid-cols-3">{sermons.map((sermon) => <article key={sermon.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold"><Link className="hover:text-indigo-700" to={`/sermons/${sermon.id}`}>{sermon.title}</Link></h3>{sermon.speakerName && <p className="mt-2 text-sm text-slate-500">{sermon.speakerName}</p>}</article>)}</div>}
      </section>
    </>
  )
}
