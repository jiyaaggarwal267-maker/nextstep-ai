import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { Briefcase, Clock, XCircle, CheckCircle2, Target, TrendingUp, Calendar, Bell } from 'lucide-react'

const STATUS_COLORS = {
  Applied: '#6366f1',
  Interview: '#f59e0b',
  Selected: '#22c55e',
  Rejected: '#ef4444',
}

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="stat-card glass-card-hover">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
      <p className="text-sm font-medium text-gray-300">{label}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ applied: 0, interview: 0, selected: 0, rejected: 0 })
  const [recentJobs, setRecentJobs] = useState([])
  const [goals, setGoals] = useState([])
  const [areaData, setAreaData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [jobsRes, goalsRes] = await Promise.all([
        api.get('/jobs'),
        api.get('/goals'),
      ])
      const jobs = jobsRes.data
      const goalList = goalsRes.data

      const s = { applied: 0, interview: 0, selected: 0, rejected: 0 }
      jobs.forEach(j => {
        if (j.status === 'Applied') s.applied++
        else if (j.status === 'Interview') s.interview++
        else if (j.status === 'Selected') s.selected++
        else if (j.status === 'Rejected') s.rejected++
      })
      setStats(s)
      setRecentJobs(jobs.slice(0, 5))
      setGoals(goalList.slice(0, 4))

      // Area chart data – last 7 days mock from real data
      const last7 = []
      const now = new Date()
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now)
        d.setDate(now.getDate() - i)
        const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' })
        const count = jobs.filter(j => {
          const jDate = new Date(j.createdAt)
          return jDate.toDateString() === d.toDateString()
        }).length
        last7.push({ day: dayStr, applications: count })
      }
      setAreaData(last7)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const pieData = [
    { name: 'Applied', value: stats.applied },
    { name: 'Interview', value: stats.interview },
    { name: 'Selected', value: stats.selected },
    { name: 'Rejected', value: stats.rejected },
  ].filter(d => d.value > 0)

  const totalGoals = goals.length
  const completedGoals = goals.filter(g => g.completed).length
  const goalPct = totalGoals ? Math.round((completedGoals / totalGoals) * 100) : 0

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="page-fade flex flex-col gap-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-400 mt-1">Here's your career overview for today</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Calendar size={15} />
          <span>{new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Briefcase} label="Applied" value={stats.applied} color="bg-primary-600" sub="Total applications" />
        <StatCard icon={Clock} label="Interview" value={stats.interview} color="bg-yellow-500" sub="Awaiting response" />
        <StatCard icon={CheckCircle2} label="Selected" value={stats.selected} color="bg-green-600" sub="Offers received" />
        <StatCard icon={XCircle} label="Rejected" value={stats.rejected} color="bg-red-600" sub="Not selected" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp size={18} className="text-primary-400" />
            <h2 className="font-semibold text-white">Applications Over Time</h2>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={areaData}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }}
                cursor={{ stroke: '#6366f1', strokeWidth: 1 }}
              />
              <Area type="monotone" dataKey="applications" stroke="#6366f1" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Status Breakdown</h2>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={STATUS_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLORS[d.name] }} />
                      <span className="text-gray-400">{d.name}</span>
                    </div>
                    <span className="font-semibold text-white">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-500 text-sm">
              <Briefcase size={32} className="mb-2 opacity-40" />
              <p>No applications yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Jobs */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Recent Applications</h2>
          {recentJobs.length > 0 ? (
            <div className="flex flex-col divide-y divide-white/5">
              {recentJobs.map(job => (
                <div key={job._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-white text-sm">{job.role}</p>
                    <p className="text-xs text-gray-400">{job.company}</p>
                  </div>
                  <span className={`badge-${job.status?.toLowerCase() === 'selected' ? 'selected' : job.status?.toLowerCase() === 'interview' ? 'interview' : job.status?.toLowerCase() === 'rejected' ? 'rejected' : 'applied'}`}>
                    {job.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-gray-500 text-sm">
              <Briefcase size={28} className="mb-2 opacity-40" />
              <p>No applications yet. Start tracking!</p>
            </div>
          )}
        </div>

        {/* Goals progress */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Goal Progress</h2>
            <div className="flex items-center gap-2">
              <Target size={15} className="text-primary-400" />
              <span className="text-sm font-semibold text-primary-400">{goalPct}%</span>
            </div>
          </div>
          {/* Overall Progress Bar */}
          <div className="w-full h-2 bg-dark-600 rounded-full mb-6">
            <div
              className="h-2 bg-gradient-to-r from-primary-600 to-primary-400 rounded-full transition-all duration-700"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          {goals.length > 0 ? (
            <div className="flex flex-col gap-3">
              {goals.map(g => (
                <div key={g._id} className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${g.completed ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`} />
                  <span className={`text-sm ${g.completed ? 'line-through text-gray-500' : 'text-gray-300'}`}>{g.title}</span>
                  {g.category && (
                    <span className="ml-auto text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded-full">{g.category}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-24 text-gray-500 text-sm">
              <Target size={28} className="mb-2 opacity-40" />
              <p>No goals yet. Set one now!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
