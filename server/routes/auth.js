const express = require('express')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const auth = require('../middleware/auth')
const router = express.Router()

const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  goals: user.goals,
})

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' })
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' })

    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: 'Email already registered' })

    const user = await User.create({ name, email, password })
    res.status(201).json({ token: genToken(user._id), user: sanitizeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' })

    const user = await User.findOne({ email })
    if (!user) return res.status(401).json({ message: 'Invalid email or password' })

    const valid = await user.comparePassword(password)
    if (!valid) return res.status(401).json({ message: 'Invalid email or password' })

    res.json({ token: genToken(user._id), user: sanitizeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, goals } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, goals },
      { new: true, runValidators: true }
    ).select('-password')
    res.json(sanitizeUser(user))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Get current user
router.get('/me', auth, async (req, res) => {
  res.json(sanitizeUser(req.user))
})

module.exports = router
