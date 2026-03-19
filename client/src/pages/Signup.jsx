import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Sparkles, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react'

const features = [
  'AI-powered resume feedback',
  'Job description analyzer',
  'Smart goal tracker',
  'Progress analytics',
]

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      const result = await signup(form.name, form.email, form.password)
      if (result?.offline) {
        toast.success('Account created! Running in demo mode 🚀')
      } else {
        toast.success('Account created! Let\'s go 🚀')
      }
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to create account'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-dark-800 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-accent-500/15 via-transparent to-transparent" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/40">
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold text-white">NextStep AI</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Start your<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400">career journey</span><br />
            today
          </h2>
          <p className="text-gray-400 text-lg max-w-sm mb-8">
            Join thousands of job seekers using AI to land their dream roles faster.
          </p>
          <ul className="flex flex-col gap-3">
            {features.map(f => (
              <li key={f} className="flex items-center gap-3 text-gray-300">
                <CheckCircle2 size={18} className="text-primary-400 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white">NextStep AI</span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">Create account</h1>
          <p className="text-gray-400 mb-8">Free forever. No credit card required.</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="label">Full name</label>
              <input
                id="name"
                type="text"
                className="input-field"
                placeholder="Your full name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Email address</label>
              <input
                id="email"
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              id="signup-btn"
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Account <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
