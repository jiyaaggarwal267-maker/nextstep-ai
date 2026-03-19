import { useState, useEffect } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { Plus, Edit2, Trash2, ExternalLink, Search, Filter, X, Briefcase } from 'lucide-react'
import Modal from '../components/Modal'

const STATUSES = ['Applied', 'Interview', 'Rejected', 'Selected']

const emptyForm = { company: '', role: '', link: '', status: 'Applied', notes: '' }

function JobForm({ form, setForm, onSubmit, onClose, isEdit }) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Company *</label>
          <input className="input-field" placeholder="e.g. Google" value={form.company}
            onChange={e => setForm({ ...form, company: e.target.value })} required />
        </div>
        <div>
          <label className="label">Role *</label>
          <input className="input-field" placeholder="e.g. SDE Intern" value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })} required />
        </div>
      </div>
      <div>
        <label className="label">Job Link</label>
        <input className="input-field" type="url" placeholder="https://..." value={form.link}
          onChange={e => setForm({ ...form, link: e.target.value })} />
      </div>
      <div>
        <label className="label">Status</label>
        <select className="input-field" value={form.status}
          onChange={e => setForm({ ...form, status: e.target.value })}>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input-field resize-none" rows={3} placeholder="Any notes about this application..."
          value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">{isEdit ? 'Save Changes' : 'Add Application'}</button>
      </div>
    </form>
  )
}

function BadgeStatus({ status }) {
  const map = { Applied: 'badge-applied', Interview: 'badge-interview', Selected: 'badge-selected', Rejected: 'badge-rejected' }
  return <span className={map[status] || 'badge-applied'}>{status}</span>
}

export default function JobTracker() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [editJob, setEditJob] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { fetchJobs() }, [])

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs')
      setJobs(data)
    } catch { toast.error('Failed to load jobs') }
    finally { setLoading(false) }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data } = await api.post('/jobs', form)
      setJobs([data, ...jobs])
      setShowAdd(false)
      setForm(emptyForm)
      toast.success('Application added!')
    } catch (err) {
  console.log(err.response?.data || err.message);
  toast.error(err.response?.data?.message || 'Failed to add application')
}
    finally { setSubmitting(false) }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data } = await api.put(`/jobs/${editJob._id}`, form)
      setJobs(jobs.map(j => j._id === editJob._id ? data : j))
      setEditJob(null)
      setForm(emptyForm)
      toast.success('Application updated!')
    } catch { toast.error('Failed to update') }
    finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return
    try {
      await api.delete(`/jobs/${id}`)
      setJobs(jobs.filter(j => j._id !== id))
      toast.success('Deleted!')
    } catch { toast.error('Failed to delete') }
  }

  const openEdit = (job) => {
    setEditJob(job)
    setForm({ company: job.company, role: job.role, link: job.link || '', status: job.status, notes: job.notes || '' })
  }

  const filtered = jobs.filter(j => {
    const matchSearch = j.company.toLowerCase().includes(search.toLowerCase()) ||
      j.role.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'All' || j.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div className="page-fade flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="section-header">🎯 Job Tracker</h1>
          <p className="section-sub">Track all your applications in one place</p>
        </div>
        <button id="add-job-btn" onClick={() => { setShowAdd(true); setForm(emptyForm) }} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Application
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            className="input-field pl-10 py-2"
            placeholder="Search company or role..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', ...STATUSES].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filterStatus === s ? 'bg-primary-600 text-white' : 'bg-dark-600 text-gray-400 hover:text-white border border-white/10'}`}
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: 'Total', count: jobs.length, color: 'text-gray-300' },
          { label: 'Applied', count: jobs.filter(j => j.status === 'Applied').length, color: 'text-primary-400' },
          { label: 'Interview', count: jobs.filter(j => j.status === 'Interview').length, color: 'text-yellow-400' },
          { label: 'Selected', count: jobs.filter(j => j.status === 'Selected').length, color: 'text-green-400' },
          { label: 'Rejected', count: jobs.filter(j => j.status === 'Rejected').length, color: 'text-red-400' },
        ].map(s => (
          <div key={s.label} className="glass-card px-4 py-2 flex items-center gap-2">
            <span className="text-gray-500 text-xs">{s.label}</span>
            <span className={`font-bold text-lg ${s.color}`}>{s.count}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center py-20 text-gray-500">
          <Briefcase size={48} className="mb-3 opacity-30" />
          <p className="text-lg font-medium">No applications found</p>
          <p className="text-sm mt-1">{jobs.length === 0 ? 'Add your first application!' : 'Try adjusting your search'}</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Company</th>
                  <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Role</th>
                  <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Status</th>
                  <th className="text-left px-5 py-3.5 text-gray-400 font-medium hidden md:table-cell">Notes</th>
                  <th className="text-left px-5 py-3.5 text-gray-400 font-medium hidden lg:table-cell">Date</th>
                  <th className="text-right px-5 py-3.5 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(job => (
                  <tr key={job._id} className="hover:bg-white/3 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">{job.company}</div>
                    </td>
                    <td className="px-5 py-4 text-gray-300">
                      <div className="flex items-center gap-2">
                        {job.role}
                        {job.link && (
                          <a href={job.link} target="_blank" rel="noopener noreferrer"
                            className="text-primary-400 hover:text-primary-300">
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4"><BadgeStatus status={job.status} /></td>
                    <td className="px-5 py-4 text-gray-500 hidden md:table-cell max-w-[200px] truncate">
                      {job.notes || '—'}
                    </td>
                    <td className="px-5 py-4 text-gray-500 hidden lg:table-cell text-xs">
                      {new Date(job.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => openEdit(job)}
                          className="p-2 rounded-lg text-gray-400 hover:text-primary-400 hover:bg-primary-500/10 transition-all">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => handleDelete(job._id)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <Modal title="Add Application" onClose={() => setShowAdd(false)}>
          <JobForm form={form} setForm={setForm} onSubmit={handleAdd} onClose={() => setShowAdd(false)} isEdit={false} />
        </Modal>
      )}

      {/* Edit Modal */}
      {editJob && (
        <Modal title="Edit Application" onClose={() => setEditJob(null)}>
          <JobForm form={form} setForm={setForm} onSubmit={handleEdit} onClose={() => setEditJob(null)} isEdit={true} />
        </Modal>
      )}
    </div>
  )
}
