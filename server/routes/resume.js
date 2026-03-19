const express = require('express')
const multer = require('multer')
const cloudinary = require('cloudinary').v2
const Resume = require('../models/Resume')
const auth = require('../middleware/auth')
const router = express.Router()

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Use memory storage — upload buffer to Cloudinary
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true)
    else cb(new Error('Only PDF files are allowed'))
  },
})

// Get resume
router.get('/', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id })
    if (!resume) return res.status(404).json({ message: 'No resume uploaded' })
    res.json(resume)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Upload / replace resume
router.post('/', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

    // Delete old resume from Cloudinary if exists
    const existing = await Resume.findOne({ user: req.user._id })
    if (existing?.publicId) {
      await cloudinary.uploader.destroy(existing.publicId, { resource_type: 'raw' })
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'raw',
          folder: 'nextstep-ai/resumes',
          public_id: `resume_${req.user._id}`,
          overwrite: true,
        },
        (error, result) => (error ? reject(error) : resolve(result))
      ).end(req.file.buffer)
    })

    const resumeData = {
      user: req.user._id,
      filename: req.file.originalname,
      url: result.secure_url,
      publicId: result.public_id,
      size: req.file.size,
      uploadedAt: new Date(),
    }

    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id },
      resumeData,
      { new: true, upsert: true }
    )
    res.json(resume)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Delete resume
router.delete('/', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id })
    if (!resume) return res.status(404).json({ message: 'No resume found' })
    if (resume.publicId) {
      await cloudinary.uploader.destroy(resume.publicId, { resource_type: 'raw' })
    }
    await Resume.deleteOne({ user: req.user._id })
    res.json({ message: 'Resume deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
