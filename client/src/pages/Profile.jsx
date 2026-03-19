import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { User, Mail, Target, Save, Sparkles, Edit2 } from 'lucide-react'

const GOAL_OPTIONS = ['Get a full-time job', 'Land an internship', 'Switch careers', 'Improve skills', 'Build projects', 'Crack FAANG']

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '',
    goals: user?.goals || [],
  })
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const toggleGoal = (goal) => {
    setForm(prev => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.put('/auth/profile', form)
      updateUser(data)
      setEditing(false)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const initial = user?.name?.charAt(0)?.toUpperCase()

  return (
    <div className="page-fade flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="section-header">👤 Profile</h1>
        <p className="section-sub">Manage your account and career goals</p>
      </div>

      {/* Avatar + info */}
      <div className="glass-card p-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-primary-500/30 flex-shrink-0">
          {initial}
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{user?.name}</h2>
          <p className="text-gray-400 flex items-center gap-2 mt-1">
            <Mail size={14} /> {user?.email}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Sparkles size={13} className="text-primary-400" />
            <span className="text-xs text-primary-400 font-medium">NextStep AI Member</span>
          </div>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className={`ml-auto btn-secondary flex items-center gap-2 text-sm ${editing ? 'border-primary-500/50 text-primary-400' : ''}`}
        >
          <Edit2 size={15} />
          {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div className="glass-card p-6 flex flex-col gap-5">
            <h3 className="font-semibold text-white">Edit Profile</h3>
            <div>
              <label className="label">Full Name</label>
              <input
                className="input-field"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                className="input-field opacity-60 cursor-not-allowed"
                value={user?.email}
                disabled
              />
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Target size={16} className="text-primary-400" />
              <h3 className="font-semibold text-white">Your Career Goals</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {GOAL_OPTIONS.map(goal => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-all border
                    ${form.goals.includes(goal)
                      ? 'bg-primary-500/20 text-primary-300 border-primary-500/40'
                      : 'bg-dark-600 text-gray-400 border-white/10 hover:border-white/20'}`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center justify-center gap-2 self-start"
          >
            {saving
              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <><Save size={16} /> Save Changes</>
            }
          </button>
        </form>
      ) : (
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target size={16} className="text-primary-400" />
            <h3 className="font-semibold text-white">Career Goals</h3>
          </div>
          {user?.goals?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.goals.map(g => (
                <span key={g} className="px-3 py-1.5 rounded-xl text-sm bg-primary-500/15 text-primary-300 border border-primary-500/30">
                  {g}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No goals set yet. Click Edit to add your career goals.</p>
          )}
        </div>
      )}
    </div>
  )
}
