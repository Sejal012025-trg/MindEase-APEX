# 🚀 MindEase - Quick Reference Card

## 📦 One-Page Cheat Sheet

### 🎯 Project Structure
```
mindease/
├── mindease-ai/         # Python FastAPI (Port 8000)
├── mindease-backend/    # Node.js Express (Port 5000)
└── mindease-frontend/   # React + Vite (Port 3000)
```

---

## ⚡ Quick Start Commands

### Start All Services (Windows PowerShell)
```powershell
# From project root
.\start-all.ps1
```

### Start Individual Services

**AI Service (Terminal 1)**
```powershell
cd mindease-ai
.\venv\Scripts\Activate.ps1
python main.py
```

**Backend (Terminal 2)**
```powershell
cd mindease-backend
npm run dev
```

**Frontend (Terminal 3)**
```powershell
cd mindease-frontend
npm run dev
```

---

## 🔧 First-Time Setup

### 1. MongoDB Atlas
```
1. Create free cluster at mongodb.com/atlas
2. Get connection string
3. Update mindease-backend/.env
```

### 2. Install Dependencies
```powershell
# AI
cd mindease-ai
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Backend
cd mindease-backend
npm install

# Frontend
cd mindease-frontend
npm install
```

### 3. Configure Environment
```powershell
# Copy .env.example to .env for each service
cd mindease-backend
Copy-Item .env.example .env
# Edit .env with your MongoDB URI

cd ..\mindease-ai
Copy-Item .env.example .env

cd ..\mindease-frontend
Copy-Item .env.example .env
```

### 4. Seed Resources
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/resources/seed" -Method Post
```

---

## 🌐 Service URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React App |
| Backend | http://localhost:5000 | REST API |
| AI Service | http://localhost:8000 | Emotion Detection |
| API Docs | http://localhost:8000/docs | FastAPI Swagger |

---

## 🔑 Key Environment Variables

### Backend (.env)
```env
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/mindease
JWT_SECRET=your_secret_key_here
AI_SERVICE_URL=http://localhost:8000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📡 API Endpoints

### Auth
```
POST /api/auth/register    # Register user
POST /api/auth/login       # Login user
GET  /api/auth/me          # Get current user (protected)
```

### Chat
```
POST /api/chat                   # Send message
GET  /api/chat/history/:sessionId # Get chat history
GET  /api/chat/sessions           # Get user sessions (protected)
```

### Resources
```
GET  /api/resources              # Get all resources
GET  /api/resources/:id          # Get single resource
GET  /api/resources?emotion=joy  # Filter by emotion
GET  /api/resources?category=tip # Filter by category
POST /api/resources/seed         # Seed resources
```

### AI Service
```
POST /emotion/    # Detect emotion
GET  /            # Health check
GET  /health      # Detailed health
```

---

## 🧪 Test Commands

### Test AI Service
```powershell
$body = @{ message = "I feel anxious" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/emotion/" -Method Post -Body $body -ContentType "application/json"
```

### Test Registration
```powershell
$body = @{
    name = "Test User"
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

### Test Resources
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/resources?emotion=anxiety" -Method Get
```

---

## 🐛 Common Issues & Fixes

### Port Already in Use
```powershell
# Find and kill process
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

### AI Model Download Slow
```
First run takes 5-10 minutes to download model (~500MB)
Subsequent runs are instant
```

### MongoDB Connection Error
```
1. Check connection string in .env
2. Verify network access in MongoDB Atlas
3. Ensure password doesn't have special characters
```

### Frontend CORS Error
```
1. Ensure backend is running
2. Check ALLOWED_ORIGINS in backend .env
3. Verify VITE_API_URL in frontend .env
```

---

## 📂 Important Files

### Configuration
```
mindease-backend/.env          # Backend config
mindease-frontend/.env         # Frontend config
mindease-ai/.env               # AI service config
```

### Data
```
mindease-backend/src/data/resources.json  # Mental health resources
```

### Entry Points
```
mindease-ai/main.py                    # AI service
mindease-backend/src/server.js         # Backend API
mindease-frontend/src/main.jsx         # Frontend app
```

---

## 🎨 Frontend Routes

| Route | Component | Access |
|-------|-----------|--------|
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/chat` | Chat | Public |
| `/resources` | Resources | Public |
| `/dashboard` | Dashboard | Protected |

---

## 🗄️ Database Collections

### users
```javascript
{ name, email, password, isAnonymous }
```

### chats
```javascript
{ userId, sessionId, messages[], isAnonymous }
```

### resources
```javascript
{ title, description, category, emotionTag[], link }
```

---

## 🚦 Health Checks

```powershell
# AI Service
Invoke-RestMethod -Uri "http://localhost:8000/health"

# Backend
Invoke-RestMethod -Uri "http://localhost:5000/api/health"

# Frontend
# Open http://localhost:3000 in browser
```

---

## 📊 Supported Emotions

```
joy, sadness, anger, fear, anxiety, love, surprise,
admiration, gratitude, disappointment, optimism, 
neutral, + 16 more from BERT GoEmotions
```

---

## 🔐 Default Test Account

```
Email: test@example.com
Password: password123
(Create during first run)
```

---

## 📝 Useful Scripts

### Stop All Services
```powershell
# Close all PowerShell windows
# Or Ctrl+C in each terminal
```

### Rebuild Frontend
```powershell
cd mindease-frontend
npm run build
```

### View Backend Logs
```powershell
cd mindease-backend
npm run dev
# Logs appear in console
```

---

## 🎯 Demo Flow

1. Start all services
2. Open http://localhost:3000
3. Register or use anonymous mode
4. Chat: "I'm stressed about exams"
5. See emotion: "anxiety"
6. Navigate to Resources
7. Filter by "anxiety"
8. Show mental health resources

---

## 📚 Documentation Files

- `README.md` - Project overview
- `SETUP_GUIDE.md` - Detailed setup
- `FEATURES_CHECKLIST.md` - Feature status
- `PROJECT_SUMMARY.md` - Complete summary
- `QUICK_REFERENCE.md` - This file

---

## 🆘 Emergency Help

### AI Service Not Starting
```powershell
cd mindease-ai
.\venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

### Backend Crashes
```powershell
# Check MongoDB connection
# Verify .env file exists
# Check if port 5000 is free
```

### Frontend Build Errors
```powershell
cd mindease-frontend
Remove-Item -Recurse -Force node_modules
npm install
npm run dev
```

---

## ✅ Pre-Demo Checklist

- [ ] All services running
- [ ] MongoDB connected
- [ ] Resources seeded
- [ ] Test account created
- [ ] Chat works
- [ ] Emotion detection works
- [ ] Resources filter works
- [ ] Browser open at localhost:3000

---

## 🎉 Quick Win Commands

### Seed Everything
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/resources/seed" -Method Post
```

### Check All Services
```powershell
# Check all in one command
Invoke-RestMethod -Uri "http://localhost:8000/health"
Invoke-RestMethod -Uri "http://localhost:5000/api/health"
Start-Process "http://localhost:3000"
```

---

**Print this page for quick reference during development! 📄**

---

Last Updated: November 11, 2025
Version: Phase 1 MVP Complete
