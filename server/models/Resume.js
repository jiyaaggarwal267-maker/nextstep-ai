const mongoose = require('mongoose')

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  filename: { type: String },
  url: { type: String, required: true },
  publicId: { type: String }, // Cloudinary public_id for deletion
  size: { type: Number },
  uploadedAt: { type: Date, default: Date.now },
}, { timestamps: true })

module.exports = mongoose.model('Resume', resumeSchema)
