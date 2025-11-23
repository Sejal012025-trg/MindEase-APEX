# ⚡ MindEase - Quick Start in 5 Minutes

> Get MindEase running locally in just 5 minutes!

---

## 🎯 What You'll Need

- ✅ Node.js 18+ installed
- ✅ Python 3.10+ installed
- ✅ MongoDB Atlas account (free tier)
- ✅ 5 minutes of your time

---

## 🚀 Step 1: MongoDB Setup (2 minutes)

### A. Create Account & Cluster
```
1. Go to: https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create cluster:
   - Choose FREE tier (M0)
   - Select region closest to you
   - Name: "mindease-cluster"
```

### B. Configure Access
```
1. Database Access:
   - Add user: mindease-admin
   - Generate password (save it!)
   
2. Network Access:
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)
```

### C. Get Connection String
```
1. Click "Connect" on cluster
2. Choose "Connect your application"
3. Copy connection string:
   mongodb+srv://mindease-admin:<password>@...

4. Replace <password> with your actual password
5. Add "/mindease" before the "?"
   Example: ...mongodb.net/mindease?retryWrites=true...
```

**✅ Save this connection string - you'll need it!**

---

## 🚀 Step 2: Install Dependencies (1 minute)

Open PowerShell in the `mindease` directory:

```powershell
# Frontend
cd mindease-frontend
npm install
cd ..

# Backend
cd mindease-backend
npm install
cd ..

# AI Service
cd mindease-ai
pip install -r requirements.txt
cd ..
```

---

## 🚀 Step 3: Configure Environment (30 seconds)

### Backend (.env)
```powershell
cd mindease-backend

# Copy example
cp .env.example .env

# Edit .env with your MongoDB connection string
# Use notepad or VS Code
notepad .env
```

**In .env, replace:**
```env
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_secret_key_min_32_chars_here_random_string
AI_SERVICE_URL=http://localhost:8000
```

**Generate JWT Secret (in PowerShell):**
```powershell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

### Frontend (.env)
```powershell
cd ../mindease-frontend

# Copy example
cp .env.example .env

# Edit .env
notepad .env
```

**In .env:**
```env
VITE_API_URL=http://localhost:5000/api
```

### AI Service (.env)
```powershell
cd ../mindease-ai

# Copy example
cp .env.example .env

# Already configured! No changes needed.
```

---

## 🚀 Step 4: Start All Services (30 seconds)

### Option A: Use Start Script (Easiest)
```powershell
cd mindease
.\start-all.ps1
```

### Option B: Manual Start (3 terminals)

**Terminal 1 - Backend:**
```powershell
cd mindease-backend
npm run dev
# Wait for "MongoDB Connected Successfully!"
```

**Terminal 2 - AI Service:**
```powershell
cd mindease-ai
python -m uvicorn main:app --reload
# Wait for model to load (~30 seconds first time)
```

**Terminal 3 - Frontend:**
```powershell
cd mindease-frontend
npm run dev
# Opens browser at http://localhost:5173
```

---

## 🚀 Step 5: Seed Database & Test (1 minute)

### Seed Resources
```powershell
# In a new PowerShell window
$response = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/resources/seed" `
    -Method Post

Write-Host "✓ Seeded $($response.count) resources!"
```

### Test the App

1. **Open Browser**: http://localhost:5173

2. **Register Account**:
   - Click "Create Account"
   - Fill in: Name, Email, Password
   - Click "Register"

3. **Test Chat**:
   - Go to "Chat" page
   - Type: "I feel anxious about my exams"
   - Watch AI detect emotion and respond!

4. **Browse Resources**:
   - Go to "Resources"
   - Filter by emotion: "anxiety"
   - See personalized recommendations

---

## ✅ Success Indicators

You should see:
- ✅ Frontend at http://localhost:5173
- ✅ Backend at http://localhost:5000
- ✅ AI Service at http://localhost:8000
- ✅ "MongoDB Connected Successfully!" in backend terminal
- ✅ "Application startup complete" in AI terminal

---

## 🎉 You're Done!

**MindEase is now running!**

Try these features:
- 💬 Chat with AI (emotion detection)
- 📚 Browse mental health resources
- 🔍 Filter by emotion or category
- 👤 View your dashboard
- 🔒 Use anonymous mode

---

## 📚 Next Steps

### Learn More
- **Full Documentation**: Read `README.md`
- **Setup Details**: Check `SETUP_GUIDE.md`
- **API Testing**: See `API_TESTING.md`
- **Troubleshooting**: Read `TROUBLESHOOTING.md`

### Deploy to Production
- **Deployment Guide**: Follow `DEPLOYMENT_GUIDE.md`
- **Platforms**: Vercel (frontend), Railway (backend/AI)

### Explore the Code
- **Frontend**: `mindease-frontend/src/`
- **Backend**: `mindease-backend/src/`
- **AI Service**: `mindease-ai/main.py`

---

## 🆘 Quick Troubleshooting

### Backend won't start?
```powershell
# Check MongoDB connection
echo $env:MONGO_URI
# Should show your connection string

# Test connection
mongosh "your_connection_string"
```

### Frontend can't reach backend?
```powershell
# Check backend is running
Invoke-RestMethod -Uri "http://localhost:5000/" -Method Get

# Should return: { message: "MindEase Backend API" }
```

### AI Service slow?
```
First request takes ~30 seconds (model loading)
Subsequent requests are fast (<1 second)
This is normal!
```

### Port already in use?
```powershell
# Find and kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in .env files
```

---

## 💡 Pro Tips

1. **Keep terminals open** - Each service needs its own terminal
2. **Wait for model** - AI service first request is slow (model loads)
3. **Use script** - `start-all.ps1` starts everything at once
4. **Check logs** - Terminal output shows helpful error messages
5. **Seed once** - Only need to seed resources once

---

## 🎓 Learning Resources

### Official Docs
- React: https://react.dev
- Node.js: https://nodejs.org
- MongoDB: https://www.mongodb.com/docs
- FastAPI: https://fastapi.tiangolo.com

### MindEase Docs
- Architecture: `ARCHITECTURE_DIAGRAM.md`
- Features: `FEATURES_CHECKLIST.md`
- API Reference: `README.md` (API section)
- Testing: `postman-collection.json`

---

## 📞 Need Help?

1. **Read**: `TROUBLESHOOTING.md` for common issues
2. **Check**: Terminal logs for error messages
3. **Test**: API endpoints with PowerShell commands
4. **Review**: Documentation files for detailed info

---

## 🌟 What's Next?

Now that MindEase is running, you can:
- ✨ Customize the UI (edit React components)
- 🎨 Change colors (edit `tailwind.config.js`)
- 📝 Add resources (edit `resources.json`)
- 🤖 Improve responses (edit `chatController.js`)
- 🚀 Deploy to production (follow `DEPLOYMENT_GUIDE.md`)

---

**Congratulations! You've successfully set up MindEase in 5 minutes! 🎉**

**Ready to help students with mental health support through AI! 💙**

---

## ⏱️ Actual Time Breakdown

- MongoDB Setup: 2 minutes
- Install Dependencies: 1 minute
- Configure Environment: 30 seconds
- Start Services: 30 seconds
- Seed & Test: 1 minute

**Total: ~5 minutes** (first-time setup)

**Subsequent starts: <30 seconds** (just run start script!)

---

