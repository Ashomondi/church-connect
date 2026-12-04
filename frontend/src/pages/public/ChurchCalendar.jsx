import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'

const monthFormatter = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })
const dateFormatter = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const timeFormatter = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

function formatDate(value) { return value ? dateFormatter.format(new Date(value)) : '' }
function formatTime(value) { return value ? timeFormatter.format(new Date(value)) : '' }

export default function ChurchCalendar() {
  const [events, setEvents] = useState([])
  const [branches, setBranches] = useState([])
  const [branchId, setBranchId] = useState('all')
  const [category, setCategory] = useState('all')
  const [view, setView] = useState('month')
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.get('/events'), api.get('/branches')])
      .then(([eventResponse, branchResponse]) => {
        if (!active) return
        setEvents(eventResponse.data.data || [])
        setBranches(branchResponse.data.data || [])
      })
      .catch(() => { if (active) setError('We could not load the church calendar right now.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const categories = useMemo(() => [...new Set(events.map((event) => event.categoryName).filter(Boolean))].sort(), [events])
  const filtered = useMemo(() => events.filter((event) =>
    (branchId === 'all' || event.branchId === branchId) &&
    (category === 'all' || event.categoryName === category)
  ), [events, branchId, category])

  const days = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1)
    start.setDate(start.getDate() - start.getDay())
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      return date
    })
  }, [month])

  const changeMonth = (amount) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1))

  if (loading) return <section className="mx-auto max-w-6xl px-5 py-12"><div className="h-72 animate-pulse rounded-3xl bg-slate-200" /></section>
  if (error) return <section className="mx-auto max-w-6xl px-5 py-12"><div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error}</div></section>

  return (
    <section className="mx-auto max-w-6xl px-5 py-10 md:py-12">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div><p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Church calendar</p><h1 className="mt-2 text-3xl font-bold md:text-4xl">Upcoming events</h1></div>
        <div className="flex rounded-xl border border-slate-200 bg-white p-1" aria-label="Calendar view">
          {['month', 'list'].map((option) => <button key={option} type="button" onClick={() => setView(option)} className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${view === option ? 'bg-indigo-700 text-white' : 'text-slate-600 hover:text-indigo-700'}`}>{option}</button>)}
        </div>
      </div>

      <div className="mt-7 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-3">
        <label className="text-sm font-semibold text-slate-700">Branch<select value={branchId} onChange={(event) => setBranchId(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"><option value="all">All branches</option>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
        <label className="text-sm font-semibold text-slate-700">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"><option value="all">All categories</option>{categories.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
        <div className="flex items-end"><p className="w-full rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600"><strong className="text-slate-900">{filtered.length}</strong> upcoming {filtered.length === 1 ? 'event' : 'events'}</p></div>
      </div>

      {view === 'month' ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4"><button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)} className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">←</button><h2 className="font-bold">{monthFormatter.format(month)}</h2><button type="button" aria-label="Next month" onClick={() => changeMonth(1)} className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">→</button></div>
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-bold uppercase text-slate-500">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day) => <div key={day} className="py-2">{day}</div>)}</div>
          <div className="grid grid-cols-7">
            {days.map((date) => {
              const dayEvents = filtered.filter((event) => { const start = new Date(event.startsAt); return start.toDateString() === date.toDateString() })
              const outside = date.getMonth() !== month.getMonth()
              return <div key={date.toISOString()} className={`min-h-28 border-b border-r border-slate-200 p-2 ${outside ? 'bg-slate-50/70 text-slate-400' : 'bg-white'}`}><span className="text-xs font-semibold">{date.getDate()}</span><div className="mt-1 space-y-1">{dayEvents.slice(0, 3).map((event) => <button key={event.id} type="button" onClick={() => setSelected(event)} className="block w-full truncate rounded-md bg-indigo-50 px-1.5 py-1 text-left text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100" title={event.title}>{formatTime(event.startsAt)} · {event.title}</button>)}</div></div>
            })}
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">No upcoming events match these filters.</p> : filtered.map((event) => (
            <article key={event.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold text-indigo-700">{formatDate(event.startsAt)}</p>{event.categoryName && <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{event.categoryName}</span>}</div><h2 className="mt-2 text-lg font-bold">{event.title}</h2><p className="mt-1 text-sm text-slate-500">{event.branchName || 'Church-wide'} · {formatTime(event.startsAt)}{event.endsAt ? ` – ${formatTime(event.endsAt)}` : ''}</p></div>
              <button type="button" onClick={() => setSelected(event)} className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">View details</button>
            </article>
          ))}
        </div>
      )}

      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="event-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div>{selected.categoryName && <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">{selected.categoryName}</p>}<h2 id="event-title" className="mt-1 text-2xl font-bold">{selected.title}</h2></div><button type="button" aria-label="Close details" onClick={() => setSelected(null)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">×</button></div><dl className="mt-6 space-y-4 text-sm"><div><dt className="font-semibold text-slate-900">Date</dt><dd className="mt-1 text-slate-600">{formatDate(selected.startsAt)}</dd></div><div><dt className="font-semibold text-slate-900">Time</dt><dd className="mt-1 text-slate-600">{formatTime(selected.startsAt)}{selected.endsAt ? ` – ${formatTime(selected.endsAt)}` : ''}</dd></div><div><dt className="font-semibold text-slate-900">Branch</dt><dd className="mt-1 text-slate-600">{selected.branchName || 'Church-wide'}</dd></div><div><dt className="font-semibold text-slate-900">Venue</dt><dd className="mt-1 text-slate-600">{selected.location || 'Venue to be announced'}</dd></div>{selected.description && <div><dt className="font-semibold text-slate-900">Description</dt><dd className="mt-1 leading-6 text-slate-600">{selected.description}</dd></div>}</dl>{selected.branchId && <Link to={`/branches/${selected.branchId}/calendar`} className="mt-6 inline-block rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800">View branch calendar</Link>}</div></div>}
    </section>
  )
}
