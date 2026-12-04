import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'

export default function BranchDirectory() {
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get('/branches')
      .then((response) => { if (active) setBranches(response.data.data || []) })
      .catch(() => { if (active) setError('We could not load the branches right now.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <p className="mb-2 text-sm font-bold uppercase tracking-wider text-indigo-600">Our locations</p>
      <h1 className="text-4xl font-bold text-slate-950">Church branches</h1>
      <p className="mt-3 max-w-2xl text-slate-600">Find a branch, explore its location, and see its upcoming gatherings.</p>

      {loading && <div className="mt-8 grid gap-5 md:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-slate-200" />)}</div>}
      {error && <div role="alert" className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error}</div>}
      {!loading && !error && branches.length === 0 && <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">No active branches are currently listed.</p>}

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {branches.map((branch) => (
          <Link key={branch.id} to={`/branches/${branch.id}`} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
            <h2 className="text-xl font-bold text-slate-950">{branch.name}</h2>
            {branch.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{branch.description}</p>}
            <p className="mt-4 text-sm leading-6 text-slate-600">{[branch.address, branch.city, branch.country].filter(Boolean).join(', ') || 'Location details coming soon'}</p>
            <p className="mt-5 text-sm font-semibold text-indigo-700">View branch →</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
