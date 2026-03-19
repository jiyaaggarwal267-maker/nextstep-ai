import { useState, useEffect, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { Upload, FileText, Download, Trash2, Eye, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const LOCAL_RESUME_KEY = 'nextstep_resume'

export default function ResumeSection() {
  const { user, offlineMode } = useAuth()
  const [resume, setResume] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchResume() }, [])

  const fetchResume = async () => {
    try {
      if (offlineMode) {
        const stored = localStorage.getItem(LOCAL_RESUME_KEY)
        if (stored) setResume(JSON.parse(stored))
        return
      }

      const { data } = await api.get('/resume')
      setResume(data)
    } catch (err) {
      // If server is down, check local storage anyway
      const stored = localStorage.getItem(LOCAL_RESUME_KEY)
      if (stored) {
        setResume(JSON.parse(stored))
      } else if (err.response?.status !== 404) {
        toast.error('Failed to load resume')
      }
    } finally { setLoading(false) }
  }

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are accepted')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB')
      return
    }
    setUploading(true)

    // Helper for local storage upload
    const uploadLocally = () => {
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => {
          const resumeData = {
            filename: file.name,
            url: reader.result, // base64
            size: file.size,
            uploadedAt: new Date().toISOString(),
            isLocal: true
          }
          localStorage.setItem(LOCAL_RESUME_KEY, JSON.stringify(resumeData))
          setResume(resumeData)
          toast.success('Resume saved locally!')
          resolve()
        }
        reader.readAsDataURL(file)
      })
    }

    if (offlineMode) {
      await uploadLocally()
      setUploading(false)
      return
    }

    const formData = new FormData()
    formData.append('resume', file)
    try {
      const { data } = await api.post('/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResume(data)
      toast.success('Resume uploaded successfully!')
    } catch (err) {
      console.error('Upload Error:', err)
      // Any error triggers local fallback to ensure user can proceed
      toast.error('Server upload failed. Saving locally to your browser instead.')
      await uploadLocally()
    } finally { setUploading(false) }
  }, [offlineMode])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
  })

  const handleDelete = async () => {
    if (!window.confirm('Delete your current resume?')) return
    try {
      if (!offlineMode && resume && !resume.isLocal) {
        await api.delete('/resume')
      }
      localStorage.removeItem(LOCAL_RESUME_KEY)
      setResume(null)
      toast.success('Resume deleted')
    } catch {
      // Even if API fails, delete local
      localStorage.removeItem(LOCAL_RESUME_KEY)
      setResume(null)
      toast.success('Resume deleted locally')
    }
  }

  const formatSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <div className="page-fade flex flex-col gap-6">
      <div>
        <h1 className="section-header">📄 Resume</h1>
        <p className="section-sub">Upload and manage your resume</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : resume ? (
        <div className="flex flex-col gap-5">
          {/* Resume card */}
          <div className="glass-card p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary-500/20">
                <FileText size={26} className="text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-white text-lg">{resume.filename || 'resume.pdf'}</h2>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                      {resume.size && <span>{formatSize(resume.size)}</span>}
                      {resume.uploadedAt && (
                        <span>· Uploaded {new Date(resume.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-green-500/10 text-green-400 text-xs font-medium px-2.5 py-1 rounded-full border border-green-500/20">
                    <CheckCircle2 size={12} />
                    Active
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-5">
                  {resume.url && (
                    <a
                      href={resume.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary flex items-center gap-2 text-sm"
                    >
                      <Eye size={15} /> View
                    </a>
                  )}
                  {resume.url && (
                    <a
                      href={resume.url}
                      download
                      className="btn-secondary flex items-center gap-2 text-sm"
                    >
                      <Download size={15} /> Download
                    </a>
                  )}
                  <button onClick={handleDelete} className="btn-danger flex items-center gap-2 text-sm">
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Replace */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Replace Resume</h3>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200
                ${isDragActive ? 'border-primary-500 bg-primary-500/5' : 'border-white/10 hover:border-primary-500/50 hover:bg-white/2'}`}
            >
              <input {...getInputProps()} />
              <Upload size={24} className={`mx-auto mb-2 ${isDragActive ? 'text-primary-400' : 'text-gray-500'}`} />
              <p className="text-sm text-gray-400">{isDragActive ? 'Drop it here!' : 'Drop a new PDF or click to upload'}</p>
              {uploading && <div className="mt-3 w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Upload area */}
          <div
            {...getRootProps()}
            id="resume-upload-zone"
            className={`glass-card p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300
              ${isDragActive
                ? 'border-primary-500 bg-primary-500/5 shadow-lg shadow-primary-500/10'
                : 'border border-dashed border-white/10 hover:border-primary-500/50'}`}
          >
            <input {...getInputProps()} />
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-600/20 to-primary-800/20 border-2 border-dashed
              ${isDragActive ? 'border-primary-500' : 'border-primary-700'} flex items-center justify-center mb-5`}>
              <Upload size={32} className={isDragActive ? 'text-primary-400' : 'text-primary-600'} />
            </div>
            {uploading ? (
              <>
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-white font-medium">Uploading...</p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold text-white mb-2">
                  {isDragActive ? 'Drop your resume here!' : 'Upload your resume'}
                </h2>
                <p className="text-gray-400 text-sm text-center max-w-xs">
                  Drag & drop a PDF file here, or click to browse. Max 5MB.
                </p>
                <button type="button" className="btn-primary mt-6 text-sm">Browse Files</button>
              </>
            )}
          </div>

          {/* Tips */}
          <div className="glass-card p-5">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-primary-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-white mb-2">Resume Tips</h3>
                <ul className="text-sm text-gray-400 flex flex-col gap-1.5">
                  <li>• Keep it to 1 page for entry-level roles</li>
                  <li>• Use strong action verbs (Led, Built, Improved, Architected)</li>
                  <li>• Quantify achievements wherever possible</li>
                  <li>• Tailor it to each job description using our AI Tools</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
