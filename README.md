# NextStep AI 🚀

Your intelligent career companion — track jobs, set goals, and get AI-powered insights.

## Project Structure
```
NextStep AI/
├── client/       ← React + Vite + Tailwind frontend
└── server/       ← Node.js + Express + MongoDB backend
```

## 🔧 Setup

### 1. Backend
```bash
cd server
# Fill in your credentials in .env
npm run dev    # starts on http://localhost:5000
```

### 2. Frontend
```bash
cd client
npm run dev    # starts on http://localhost:5173
```

### 3. Configure `.env` in `server/`
```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## ✨ Features
- 🔐 JWT Authentication (signup/login)
- 📊 Dashboard with charts (Recharts)
- 📌 Job/Internship Tracker (CRUD + search/filter)
- 🎯 Goal Tracker (categories, progress, deadlines)
- 📄 Resume Upload (Cloudinary PDF storage)
- 🤖 AI Resume Feedback (rule-based analysis)
- 🤖 JD Skill Analyzer (keyword matching + gap detection)
- 📱 Fully responsive dark UI
