import { useState, useEffect } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { Plus, Trash2, CheckCircle2, Circle, Target, ChevronDown } from 'lucide-react'
import Modal from '../components/Modal'

const CATEGORIES = ['DSA', 'Projects', 'Applications', 'Networking', 'Learning', 'Other']

const emptyForm = { title: '', category: 'DSA', deadline: '' }

export default function GoalTracker() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => { fetchGoals() }, [])

  const fetchGoals = async () => {
    try {
      const { data } = await api.get('/goals')
      setGoals(data)
    } catch { toast.error('Failed to load goals') }
    finally { setLoading(false) }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/goals', form)
      setGoals([data, ...goals])
      setShowAdd(false)
      setForm(emptyForm)
      toast.success('Goal added!')
    } catch { toast.error('Failed to add goal') }
  }

  const toggleComplete = async (goal) => {
    try {
      const { data } = await api.put(`/goals/${goal._id}`, { completed: !goal.completed })
      setGoals(goals.map(g => g._id === goal._id ? data : g))
      if (!goal.completed) toast.success('Goal completed! 🎉')
    } catch { toast.error('Failed to update goal') }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/goals/${id}`)
      setGoals(goals.filter(g => g._id !== id))
      toast.success('Goal deleted')
    } catch { toast.error('Failed to delete') }
  }

  const total = goals.length
  const completed = goals.filter(g => g.completed).length
  const pct = total ? Math.round((completed / total) * 100) : 0

  // Group by category
  const grouped = CATEGORIES.reduce((acc, cat) => {
    const catGoals = goals.filter(g => g.category === cat)
    if (catGoals.length > 0) acc[cat] = catGoals
    return acc
  }, {})

  const catColors = {
    DSA: 'from-blue-500 to-blue-700',
    Projects: 'from-purple-500 to-purple-700',
    Applications: 'from-primary-500 to-primary-700',
    Networking: 'from-cyan-500 to-cyan-700',
    Learning: 'from-green-500 to-green-700',
    Other: 'from-gray-500 to-gray-700',
  }

  return (
    <div className="page-fade flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="section-header">🎯 Goal Tracker</h1>
          <p className="section-sub">Set and track your career milestones</p>
        </div>
        <button id="add-goal-btn" onClick={() => { setShowAdd(true); setForm(emptyForm) }} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Goal
        </button>
      </div>

      {/* Progress summary */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-white font-semibold">{completed} / {total} goals completed</p>
            <p className="text-gray-400 text-sm">Keep pushing—you're doing great!</p>
          </div>
          <div className="relative w-16 h-16">
            <svg viewBox="0 0 64 64" className="rotate-[-90deg]">
              <circle cx="32" cy="32" r="28" fill="none" stroke="#1a1a2e" strokeWidth="8" />
              <circle
                cx="32" cy="32" r="28" fill="none" stroke="#6366f1" strokeWidth="8"
                strokeDasharray={`${pct * 1.758} 175.9`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">{pct}%</span>
          </div>
        </div>
        <div className="w-full h-2 bg-dark-600 rounded-full">
          <div
            className="h-2 bg-gradient-to-r from-primary-600 to-primary-400 rounded-full transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : goals.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center py-20 text-gray-500">
          <Target size={48} className="mb-3 opacity-30" />
          <p className="text-lg font-medium">No goals yet</p>
          <p className="text-sm mt-1">Start by adding your first goal!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {Object.entries(grouped).map(([cat, catGoals]) => {
            const catCompleted = catGoals.filter(g => g.completed).length
            const catPct = Math.round((catCompleted / catGoals.length) * 100)
            return (
              <div key={cat} className="glass-card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${catColors[cat] || catColors.Other} flex items-center justify-center`}>
                    <Target size={14} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white">{cat}</h3>
                      <span className="text-xs text-gray-400">{catCompleted}/{catGoals.length} · {catPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-dark-600 rounded-full mt-1.5">
                      <div className={`h-1.5 bg-gradient-to-r ${catColors[cat] || catColors.Other} rounded-full`}
                        style={{ width: `${catPct}%` }} />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2.5">
                  {catGoals.map(goal => (
                    <div key={goal._id}
                      className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-white/5 transition-all group">
                      <button onClick={() => toggleComplete(goal)} className="flex-shrink-0 transition-transform hover:scale-110">
                        {goal.completed
                          ? <CheckCircle2 size={20} className="text-primary-500" />
                          : <Circle size={20} className="text-gray-600 hover:text-gray-400" />
                        }
                      </button>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${goal.completed ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                          {goal.title}
                        </p>
                        {goal.deadline && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            Due: {new Date(goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(goal._id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showAdd && (
        <Modal title="Add Goal" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} className="flex flex-col gap-4">
            <div>
              <label className="label">Goal Title *</label>
              <input className="input-field" placeholder="e.g. Solve 100 DSA problems"
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input-field" value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Deadline (optional)</label>
              <input type="date" className="input-field" value={form.deadline}
                onChange={e => setForm({ ...form, deadline: e.target.value })} />
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Add Goal</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
