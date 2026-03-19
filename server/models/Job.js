const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  link: { type: String, trim: true },
  status: {
    type: String,
    enum: ['Applied', 'Interview', 'Rejected', 'Selected'],
    default: 'Applied',
  },
  notes: { type: String, trim: true },
}, { timestamps: true })

module.exports = mongoose.model('Job', jobSchema)
