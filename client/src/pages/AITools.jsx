import { useState } from 'react'
import { Sparkles, FileSearch, Zap, CheckCircle2, AlertTriangle, ChevronRight, Clipboard, RotateCcw } from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

// ─── Resume Feedback ─────────────────────────────────────────────
const RESUME_RULES = [
  {
    id: 'action_verbs',
    label: 'Action Verbs',
    check: (text) => {
      const verbs = ['led', 'built', 'developed', 'designed', 'implemented', 'architected', 'improved', 'achieved', 'delivered', 'launched', 'created', 'managed', 'optimized', 'reduced', 'increased', 'spearheaded', 'streamlined', 'collaborated']
      const lower = text.toLowerCase()
      const found = verbs.filter(v => lower.includes(v)).length
      const ok = found >= 4
      return { ok, message: ok ? `Good — found ${found} strong action verbs` : `Add more action verbs (e.g. Led, Built, Improved, Reduced). Found only ${found}.` }
    }
  },
  {
    id: 'quantified',
    label: 'Quantified Results',
    check: (text) => {
      const hasNumbers = /\d+%|\d+x|\d+ (users|projects|teams|million|k\b|seconds|ms)/.test(text.toLowerCase())
      return {
        ok: hasNumbers,
        message: hasNumbers ? 'Great — you have quantified achievements' : 'Add numbers to your achievements (e.g. "Improved speed by 40%", "Built for 10K users")'
      }
    }
  },
  {
    id: 'projects',
    label: 'Projects Section',
    check: (text) => {
      const lower = text.toLowerCase()
      const ok = lower.includes('project')
      return { ok, message: ok ? 'Projects section detected' : 'Add a Projects section to showcase your practical skills' }
    }
  },
  {
    id: 'skills',
    label: 'Skills Listed',
    check: (text) => {
      const lower = text.toLowerCase()
      const ok = lower.includes('skill') || lower.includes('technolog') || lower.includes('language') || lower.includes('framework')
      return { ok, message: ok ? 'Skills section detected' : 'Add a Skills/Technologies section' }
    }
  },
  {
    id: 'contact',
    label: 'Contact Info',
    check: (text) => {
      const hasEmail = /[@]/.test(text)
      const hasPhone = /\d{10}|\+\d/.test(text)
      const ok = hasEmail && hasPhone
      return { ok, message: ok ? 'Contact info looks complete' : 'Ensure your email and phone number are included' }
    }
  },
  {
    id: 'education',
    label: 'Education',
    check: (text) => {
      const lower = text.toLowerCase()
      const ok = lower.includes('b.tech') || lower.includes('bachelor') || lower.includes('university') || lower.includes('college') || lower.includes('cgpa') || lower.includes('gpa')
      return { ok, message: ok ? 'Education section found' : 'Add your education details (degree, college, GPA)' }
    }
  },
]

// ─── JD Analyzer ─────────────────────────────────────────────────
const TECH_SKILLS = [
  'python','javascript','java','c++','typescript','react','node.js','nodejs','express',
  'mongodb','postgresql','mysql','redis','docker','kubernetes','aws','gcp','azure',
  'git','linux','rest','graphql','html','css','tailwind','next.js','nextjs','django',
  'flask','spring','angular','vue','flutter','swift','kotlin','machine learning',
  'deep learning','tensorflow','pytorch','sql','nosql','microservices','ci/cd',
  'data structures','algorithms','dsa','system design','figma','webpack','vite',
]

function analyzeJD(jdText) {
  const lower = jdText.toLowerCase()
  const required = TECH_SKILLS.filter(s => lower.includes(s))
  return required
}

function analyzeResumeVsJD(resumeText, requiredSkills) {
  const lower = resumeText.toLowerCase()
  const present = requiredSkills.filter(s => lower.includes(s))
  const missing = requiredSkills.filter(s => !lower.includes(s))
  return { present, missing }
}

// ─── Main Component ───────────────────────────────────────────────
export default function AITools() {
  const [activeTab, setActiveTab] = useState('resume')

  // Resume feedback
  const [resumeText, setResumeText] = useState('')
  const [feedbackResults, setFeedbackResults] = useState(null)

  // JD Analyzer
  const [jdText, setJdText] = useState('')
  const [resumeText2, setResumeText2] = useState('')
  const [jdResults, setJdResults] = useState(null)

  const analyzeResume = () => {
    if (!resumeText.trim()) { toast.error('Paste your resume text first'); return }
    const results = RESUME_RULES.map(rule => ({ ...rule, result: rule.check(resumeText) }))
    setFeedbackResults(results)
    toast.success('Analysis complete!')
  }

  const analyzeJDClick = () => {
    if (!jdText.trim()) { toast.error('Paste a job description first'); return }
    const required = analyzeJD(jdText)
    if (required.length === 0) { toast.error('Could not detect specific tech skills in this JD'); return }
    let match = null
    if (resumeText2.trim()) {
      match = analyzeResumeVsJD(resumeText2, required)
    }
    setJdResults({ required, match })
    toast.success('JD analyzed!')
  }

  return (
    <div className="page-fade flex flex-col gap-6">
      <div>
        <h1 className="section-header">🤖 AI Tools</h1>
        <p className="section-sub">Get AI-powered insights to strengthen your profile</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/5 pb-0">
        {[
          { id: 'resume', label: 'Resume Feedback', icon: FileSearch },
          { id: 'jd', label: 'JD Analyzer', icon: Sparkles },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-all duration-200
              ${activeTab === t.id
                ? 'border-primary-500 text-primary-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'}`}
          >
            <t.icon size={16} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Resume Feedback */}
      {activeTab === 'resume' && (
        <div className="flex flex-col gap-5">
          <div className="glass-card p-6">
            <h2 className="font-semibold text-white mb-1">Paste Your Resume Text</h2>
            <p className="text-sm text-gray-400 mb-4">Copy your resume content and paste it below for AI feedback</p>
            <textarea
              id="resume-feedback-input"
              className="input-field resize-none font-mono text-sm"
              rows={10}
              placeholder="Paste your resume text here..."
              value={resumeText}
              onChange={e => setResumeText(e.target.value)}
            />
            <div className="flex gap-3 mt-4">
              <button onClick={analyzeResume} className="btn-primary flex items-center gap-2">
                <Zap size={16} /> Analyze Resume
              </button>
              {feedbackResults && (
                <button onClick={() => { setFeedbackResults(null); setResumeText('') }} className="btn-secondary flex items-center gap-2">
                  <RotateCcw size={15} /> Reset
                </button>
              )}
            </div>
          </div>

          {feedbackResults && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles size={18} className="text-primary-400" />
                <h2 className="font-semibold text-white">Feedback Results</h2>
                <div className="ml-auto text-sm font-medium text-gray-400">
                  {feedbackResults.filter(r => r.result.ok).length}/{feedbackResults.length} passed
                </div>
              </div>
              {feedbackResults.map(item => (
                <div key={item.id} className={`glass-card p-4 border ${item.result.ok ? 'border-green-500/20' : 'border-yellow-500/20'}`}>
                  <div className="flex items-start gap-3">
                    {item.result.ok
                      ? <CheckCircle2 size={18} className="text-green-400 flex-shrink-0 mt-0.5" />
                      : <AlertTriangle size={18} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                    }
                    <div>
                      <p className={`text-sm font-semibold ${item.result.ok ? 'text-green-400' : 'text-yellow-400'}`}>{item.label}</p>
                      <p className="text-sm text-gray-300 mt-0.5">{item.result.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* JD Analyzer */}
      {activeTab === 'jd' && (
        <div className="flex flex-col gap-5">
          <div className="glass-card p-6">
            <h2 className="font-semibold text-white mb-1">Job Description Analyzer</h2>
            <p className="text-sm text-gray-400 mb-4">Paste the JD to extract required skills, and optionally compare with your resume</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="label">Job Description *</label>
                <textarea
                  id="jd-input"
                  className="input-field resize-none text-sm"
                  rows={10}
                  placeholder="Paste the job description here..."
                  value={jdText}
                  onChange={e => setJdText(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Your Resume (optional — for skill gap)</label>
                <textarea
                  id="resume-jd-input"
                  className="input-field resize-none text-sm"
                  rows={10}
                  placeholder="Paste your resume text here to see skill gaps..."
                  value={resumeText2}
                  onChange={e => setResumeText2(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={analyzeJDClick} className="btn-primary flex items-center gap-2">
                <Sparkles size={16} /> Analyze JD
              </button>
              {jdResults && (
                <button onClick={() => { setJdResults(null); setJdText(''); setResumeText2('') }} className="btn-secondary flex items-center gap-2">
                  <RotateCcw size={15} /> Reset
                </button>
              )}
            </div>
          </div>

          {jdResults && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Required skills */}
              <div className="glass-card p-5">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Zap size={16} className="text-primary-400" />
                  Required Skills ({jdResults.required.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {jdResults.required.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded-lg bg-primary-500/20 text-primary-300 text-xs font-medium border border-primary-500/30 capitalize">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Skill Gap */}
              {jdResults.match ? (
                <div className="glass-card p-5">
                  <h3 className="font-semibold text-white mb-1 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-yellow-400" />
                    Skill Gap Analysis
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Match: {jdResults.match.present.length}/{jdResults.required.length} skills ({Math.round(jdResults.match.present.length / jdResults.required.length * 100)}%)
                  </p>
                  <div className="w-full h-1.5 bg-dark-600 rounded-full mb-4">
                    <div
                      className="h-1.5 bg-gradient-to-r from-green-600 to-green-400 rounded-full"
                      style={{ width: `${Math.round(jdResults.match.present.length / jdResults.required.length * 100)}%` }}
                    />
                  </div>
                  {jdResults.match.missing.length > 0 && (
                    <>
                      <p className="text-xs font-semibold text-red-400 mb-2">Missing Skills:</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {jdResults.match.missing.map(s => (
                          <span key={s} className="px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 text-xs font-medium border border-red-500/30 capitalize">
                            {s}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                  {jdResults.match.present.length > 0 && (
                    <>
                      <p className="text-xs font-semibold text-green-400 mb-2">Skills You Have:</p>
                      <div className="flex flex-wrap gap-2">
                        {jdResults.match.present.map(s => (
                          <span key={s} className="px-2.5 py-1 rounded-lg bg-green-500/20 text-green-300 text-xs font-medium border border-green-500/30 capitalize">
                            {s}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="glass-card p-5 flex flex-col items-center justify-center text-center text-gray-500">
                  <Clipboard size={32} className="mb-2 opacity-30" />
                  <p className="text-sm font-medium text-gray-400">Paste your resume on the left</p>
                  <p className="text-xs mt-1">We'll show which skills you already have and which to learn</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
