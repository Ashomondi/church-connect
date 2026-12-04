import { useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import { api } from '../../services/api'

const emptyForm = { name: '', description: '', address: '', city: '', country: '', phone: '', email: '', isActive: true }

export default function BranchManagement() {
  const [branches, setBranches] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedId, setSelectedId] = useState('')
  const [administratorData, setAdministratorData] = useState({ administrators: [], availableUsers: [] })
  const [selectedUser, setSelectedUser] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadBranches = () => api.get('/admin/branches').then((response) => setBranches(response.data.data || []))
  const loadAdministrators = (branchId) => api.get(`/branches/${branchId}/administrators`).then((response) => setAdministratorData(response.data))

  useEffect(() => {
    let active = true
    api.get('/admin/branches')
      .then((response) => { if (active) setBranches(response.data.data || []) })
      .catch(() => { if (active) setError('We could not load branches.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const selectBranch = (branch) => {
    setEditingId(branch.id)
    setForm({ name: branch.name || '', description: branch.description || '', address: branch.address || '', city: branch.city || '', country: branch.country || '', phone: branch.phone || '', email: branch.email || '', isActive: branch.isActive })
  }

  const resetForm = () => { setEditingId(null); setForm(emptyForm); setMessage('') }
  const updateField = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true); setError(''); setMessage('')
    try {
      if (editingId) await api.put(`/branches/${editingId}`, form)
      else await api.post('/branches', form)
      await loadBranches()
      setMessage(editingId ? 'Branch updated.' : 'Branch created.')
      resetForm()
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not save the branch.')
    } finally { setSaving(false) }
  }

  const selectForAdministrators = async (event) => {
    const branchId = event.target.value
    setSelectedId(branchId); setSelectedUser('')
    if (!branchId) { setAdministratorData({ administrators: [], availableUsers: [] }); return }
    try { await loadAdministrators(branchId); setError('') } catch { setError('Could not load administrators.') }
  }

  const assign = async (event) => {
    event.preventDefault()
    if (!selectedId || !selectedUser) return
    try { await api.post(`/branches/${selectedId}/administrators`, { userId: selectedUser }); await loadAdministrators(selectedId); setSelectedUser(''); setMessage('Administrator assigned.') } catch (requestError) { setError(requestError.response?.data?.error || 'Could not assign administrator.') }
  }

  const remove = async (userId) => {
    try { await api.delete(`/branches/${selectedId}/administrators/${userId}`); await loadAdministrators(selectedId); setMessage('Administrator removed.') } catch { setError('Could not remove administrator.') }
  }

  return (
    <section>
      <PageHeader title="Branch Management" description="Create and manage branches and assigned administrators." />
      {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {message && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</div>}

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-bold">{editingId ? 'Edit branch' : 'Create branch'}</h2>
          <div className="space-y-4">
            <label className="block text-sm font-semibold">Name<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" name="name" value={form.name} onChange={updateField} required /></label>
            <label className="block text-sm font-semibold">Description<textarea className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" name="description" rows="3" value={form.description} onChange={updateField} /></label>
            <label className="block text-sm font-semibold">Address<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" name="address" value={form.address} onChange={updateField} /></label>
            <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">City<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" name="city" value={form.city} onChange={updateField} /></label><label className="text-sm font-semibold">Country<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" name="country" value={form.country} onChange={updateField} /></label></div>
            <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">Phone<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" name="phone" value={form.phone} onChange={updateField} /></label><label className="text-sm font-semibold">Email<input type="email" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" name="email" value={form.email} onChange={updateField} /></label></div>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="isActive" checked={form.isActive} onChange={updateField} /> Active branch</label>
          </div>
          <div className="mt-5 flex gap-2"><button disabled={saving} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" type="submit">{saving ? 'Saving...' : editingId ? 'Update branch' : 'Create branch'}</button>{editingId && <button type="button" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={resetForm}>Cancel</button>}</div>
        </form>

        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-200 p-5"><h2 className="text-lg font-bold">All branches</h2></div>{loading ? <p className="p-5 text-sm text-slate-500">Loading...</p> : <div className="divide-y divide-slate-100">{branches.map((branch) => <button key={branch.id} type="button" onClick={() => selectBranch(branch)} className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50"><span><span className="block font-semibold">{branch.name}</span><span className="text-sm text-slate-500">{[branch.city, branch.country].filter(Boolean).join(', ') || 'Location not set'}</span></span><span className={`rounded-full px-2 py-1 text-xs font-semibold ${branch.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{branch.isActive ? 'Active' : 'Inactive'}</span></button>)}</div>}</div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold">Assign branch administrators</h2>
            <label className="mt-4 block text-sm font-semibold">Branch<select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={selectedId} onChange={selectForAdministrators}><option value="">Select a branch</option>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
            {selectedId && <>
              <form onSubmit={assign} className="mt-4 flex gap-2">
                <select className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" value={selectedUser} onChange={(event) => setSelectedUser(event.target.value)}><option value="">Select a user</option>{administratorData.availableUsers.map((user) => <option key={user.id} value={user.id}>{user.fullName} ({user.email})</option>)}</select>
                <button type="submit" className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white">Assign</button>
              </form>
              <div className="mt-4 divide-y divide-slate-100">
                {administratorData.administrators.length === 0 ? <p className="py-3 text-sm text-slate-500">No administrators assigned.</p> : administratorData.administrators.map((administrator) => <div key={administrator.id} className="flex items-center justify-between py-3"><span><span className="block text-sm font-semibold">{administrator.fullName}</span><span className="text-xs text-slate-500">{administrator.email}</span></span><button type="button" onClick={() => remove(administrator.id)} className="text-sm font-semibold text-red-600">Remove</button></div>)}
              </div>
            </>}
          </div>
        </div>
      </div>
    </section>
  )
}
