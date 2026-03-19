const express = require('express')
const Job = require('../models/Job')
const auth = require('../middleware/auth')
const router = express.Router()

// Get all jobs for user
router.get('/', auth, async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json(jobs)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Add job
router.post('/', auth, async (req, res) => {
  try {
    const { company, role, link, status, notes } = req.body
    if (!company || !role) return res.status(400).json({ message: 'Company and role are required' })
    const job = await Job.create({ user: req.user._id, company, role, link, status, notes })
    res.status(201).json(job)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Update job
router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    if (!job) return res.status(404).json({ message: 'Job not found' })
    res.json(job)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Delete job
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user._id })
    if (!job) return res.status(404).json({ message: 'Job not found' })
    res.json({ message: 'Deleted successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
