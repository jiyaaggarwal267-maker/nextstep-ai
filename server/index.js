const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')

dotenv.config()

const app = express()

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://nextstep-ai-nine.vercel.app'
  ],
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))


// Routes
app.get("/", (req, res) => {
  res.send("NextStep AI Backend is running 🚀");
});
app.use('/api/auth', require('./routes/auth'))
app.use('/api/jobs', require('./routes/jobs'))
app.use('/api/goals', require('./routes/goals'))
app.use('/api/resume', require('./routes/resume'))

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'NextStep AI API running' }))

// Connect DB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    const PORT = process.env.PORT || 5000
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`))
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message)
    process.exit(1)
  })
