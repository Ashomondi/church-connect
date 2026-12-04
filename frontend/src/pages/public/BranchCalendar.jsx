import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../services/api'

const monthFormatter = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })
const dateFormatter = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const timeFormatter = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

export default function BranchCalendar() {
  const { branchId } = useParams()
  const [branch, setBranch] = useState(null)
  const [events, setEvents] = useState([])
  const [category, setCategory] = useState('all')
  const [view, setView] = useState('month')
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.get(`/branches/${branchId}`), api.get(`/branches/${branchId}/events`)])
      .then(([branchResponse, eventResponse]) => {
        if (!active) return
        setBranch(branchResponse.data)
        setEvents(eventResponse.data.data || [])
      })
      .catch(() => { if (active) setError('We could not load this branch calendar right now.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [branchId])

  const categories = useMemo(() => [...new Set(events.map((event) => event.categoryName).filter(Boolean))].sort(), [events])
  const filtered = useMemo(() => events.filter((event) => category === 'all' || event.categoryName === category), [events, category])
  const days = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1)
    start.setDate(start.getDate() - start.getDay())
    return Array.from({ length: 42 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); return date })
  }, [month])

  const formatDate = (value) => value ? dateFormatter.format(new Date(value)) : ''
  const formatTime = (value) => value ? timeFormatter.format(new Date(value)) : ''

  if (loading) return <section className="mx-auto max-w-6xl px-5 py-12"><div className="h-72 animate-pulse rounded-3xl bg-slate-200" /></section>
  if (error) return <section className="mx-auto max-w-6xl px-5 py-12"><div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error}</div></section>

  return (
    <section className="mx-auto max-w-6xl px-5 py-10 md:py-12">
      <Link to={`/branches/${branchId}`} className="text-sm font-semibold text-indigo-700">← Back to {branch?.name || 'branch'}</Link>
      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Branch calendar</p><h1 className="mt-2 text-3xl font-bold md:text-4xl">{branch?.name}</h1></div><div className="flex rounded-xl border border-slate-200 bg-white p-1">{['month', 'list'].map((option) => <button key={option} type="button" onClick={() => setView(option)} className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${view === option ? 'bg-indigo-700 text-white' : 'text-slate-600'}`}>{option}</button>)}</div></div>

      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end"><label className="text-sm font-semibold text-slate-700 sm:w-72">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"><option value="all">All categories</option>{categories.map((name) => <option key={name} value={name}>{name}</option>)}</select></label><p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:ml-auto"><strong className="text-slate-900">{filtered.length}</strong> upcoming {filtered.length === 1 ? 'event' : 'events'}</p></div>

      {view === 'month' ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4"><button type="button" aria-label="Previous month" onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))} className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">←</button><h2 className="font-bold">{monthFormatter.format(month)}</h2><button type="button" aria-label="Next month" onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))} className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">→</button></div>
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-bold uppercase text-slate-500">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day) => <div key={day} className="py-2">{day}</div>)}</div>
          <div className="grid grid-cols-7">{days.map((date) => { const dayEvents = filtered.filter((event) => new Date(event.startsAt).toDateString() === date.toDateString()); return <div key={date.toISOString()} className={`min-h-28 border-b border-r border-slate-200 p-2 ${date.getMonth() !== month.getMonth() ? 'bg-slate-50/70 text-slate-400' : 'bg-white'}`}><span className="text-xs font-semibold">{date.getDate()}</span><div className="mt-1 space-y-1">{dayEvents.slice(0, 3).map((event) => <button key={event.id} type="button" onClick={() => setSelected(event)} className="block w-full truncate rounded-md bg-indigo-50 px-1.5 py-1 text-left text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100">{formatTime(event.startsAt)} · {event.title}</button>)}</div></div> })}</div>
        </div>
      ) : (
        <div className="mt-6 space-y-3">{filtered.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">No upcoming events match this category.</p> : filtered.map((event) => <article key={event.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><p className="text-sm font-bold text-indigo-700">{formatDate(event.startsAt)}</p>{event.categoryName && <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{event.categoryName}</span>}</div><h2 className="mt-2 text-lg font-bold">{event.title}</h2><p className="mt-1 text-sm text-slate-500">{formatTime(event.startsAt)}{event.endsAt ? ` – ${formatTime(event.endsAt)}` : ''} · {event.location || 'Venue to be announced'}</p></div><button type="button" onClick={() => setSelected(event)} className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">View details</button></article>)}</div>
      )}

      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div>{selected.categoryName && <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">{selected.categoryName}</p>}<h2 className="mt-1 text-2xl font-bold">{selected.title}</h2></div><button type="button" aria-label="Close details" onClick={() => setSelected(null)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">×</button></div><dl className="mt-6 space-y-4 text-sm"><div><dt className="font-semibold">Date</dt><dd className="mt-1 text-slate-600">{formatDate(selected.startsAt)}</dd></div><div><dt className="font-semibold">Time</dt><dd className="mt-1 text-slate-600">{formatTime(selected.startsAt)}{selected.endsAt ? ` – ${formatTime(selected.endsAt)}` : ''}</dd></div><div><dt className="font-semibold">Branch</dt><dd className="mt-1 text-slate-600">{branch?.name}</dd></div><div><dt className="font-semibold">Venue</dt><dd className="mt-1 text-slate-600">{selected.location || 'Venue to be announced'}</dd></div>{selected.description && <div><dt className="font-semibold">Description</dt><dd className="mt-1 leading-6 text-slate-600">{selected.description}</dd></div>}</dl></div></div>}
    </section>
  )
}
