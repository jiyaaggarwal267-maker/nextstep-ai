const mongoose = require('mongoose')

const goalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['DSA', 'Projects', 'Applications', 'Networking', 'Learning', 'Other'],
    default: 'Other',
  },
  completed: { type: Boolean, default: false },
  deadline: { type: Date },
}, { timestamps: true })

module.exports = mongoose.model('Goal', goalSchema)
