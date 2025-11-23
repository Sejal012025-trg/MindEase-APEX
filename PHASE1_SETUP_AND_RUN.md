# 🚀 Phase 1 - Setup and Run Guide

## ✅ What Phase 1 Includes

Phase 1 is the **MVP (Minimum Viable Product)** with these features:
- ✅ User Authentication (Login/Register)
- ✅ AI Emotion Detection Chat (BERT model)
- ✅ Mental Health Resources Library
- ✅ Dashboard
- ✅ Counselor Management
- ✅ Appointment Booking
- ✅ Community Forum
- ✅ Real-time Socket.io Communication

---

## 📋 Prerequisites Checklist

Before starting, ensure you have:
- ✅ **Node.js 18+** installed (`node --version`)
- ✅ **Python 3.10+** installed (`python --version`)
- ✅ **MongoDB Atlas** account (already set up in your .env)
- ✅ Internet connection (for downloading dependencies)

---

## 🎯 Step-by-Step Setup

### **Step 1: Install Backend Dependencies**

```powershell
# Navigate to backend folder
cd "d:\VS Code\Acode\mindease-backend"

# Install all Node.js packages
npm install

# Verify installation
npm list --depth=0
```

**Expected packages:**
- express
- mongoose
- cors
- jsonwebtoken
- bcryptjs
- socket.io
- dotenv
- helmet
- morgan

---

### **Step 2: Install Frontend Dependencies**

```powershell
# Navigate to frontend folder
cd "d:\VS Code\Acode\mindease-frontend"

# Install all React packages
npm install

# Verify installation
npm list --depth=0
```

**Expected packages:**
- react
- react-dom
- react-router-dom
- axios
- vite
- tailwindcss

---

### **Step 3: Setup AI Service (Python)**

```powershell
# Navigate to AI service folder
cd "d:\VS Code\Acode\mindease-ai"

# Check if venv exists
Test-Path .\venv

# If FALSE, create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# If you get execution policy error, run:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then try activating again
.\venv\Scripts\Activate.ps1

# Install Python packages (this will take 2-3 minutes)
pip install -r requirements.txt

# Verify installation
pip list
```

**Expected packages:**
- fastapi
- uvicorn
- transformers
- torch
- python-dotenv

---

### **Step 4: Verify Environment Files**

Your .env files are already configured! Let's verify:

#### **Backend .env** (already good ✅)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://shubhambadgujari076_db_user:2MDn8DPVu9fdQ5Mq@mindease-cluster.lh2fjar.mongodb.net/?appName=mindease-cluster
JWT_SECRET=686af527cc145a4327251ac72232ebf7c23213c8b6f4b99ae05d3373e21bcf275e2aa63ef99cdadf1787ea4e38ee00234a41a120e039bd0f9479144e9b0997dc
JWT_EXPIRE=7d
AI_SERVICE_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

#### **Frontend .env** (already good ✅)
```env
VITE_API_URL=http://localhost:5000/api
```

#### **AI Service .env** (already good ✅)
```env
HOST=0.0.0.0
PORT=8000
MODEL_NAME=bhadresh-savani/bert-base-go-emotion
LOG_LEVEL=INFO
```

---

## 🚀 Running Phase 1

### **Method 1: Automated Start (Recommended)**

Use the provided start script:

```powershell
cd "d:\VS Code\Acode"
.\start-all.ps1
```

This will:
- ✅ Start Backend on port 5000
- ✅ Start AI Service on port 8000
- ✅ Start Frontend on port 5173
- ✅ Open browser automatically

---

### **Method 2: Manual Start (3 Terminals)**

#### **Terminal 1 - Start Backend**

```powershell
# Open PowerShell Terminal 1
cd "d:\VS Code\Acode\mindease-backend"

# Start backend
npm run dev
```

**Expected Output:**
```
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🧠 MindEase Backend Server                         ║
║                                                       ║
║   🚀 Server running on port 5000                     ║
║   🌍 Environment: development                        ║
║   📡 API: http://localhost:5000                      ║
║   🔌 WebSocket: ws://localhost:5000                  ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝

🗄️  MongoDB Connected Successfully!
✅ Database: mindease-cluster
```

**✅ Backend is ready when you see "MongoDB Connected Successfully!"**

---

#### **Terminal 2 - Start AI Service**

```powershell
# Open PowerShell Terminal 2
cd "d:\VS Code\Acode\mindease-ai"

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Start AI service
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Expected Output:**
```
INFO:     Will watch for changes in these directories: ['d:\\VS Code\\Acode\\mindease-ai']
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [XXXX] using WatchFiles
INFO:     Started server process [XXXX]
INFO:     Waiting for application startup.

🤖 Loading emotion detection model: bhadresh-savani/bert-base-go-emotion
📦 Downloading model (first time only - ~400MB)...
✅ Model loaded successfully!

INFO:     Application startup complete.
```

**⏰ First-time model download takes 2-3 minutes**
**✅ AI Service is ready when you see "Application startup complete"**

---

#### **Terminal 3 - Start Frontend**

```powershell
# Open PowerShell Terminal 3
cd "d:\VS Code\Acode\mindease-frontend"

# Start frontend
npm run dev
```

**Expected Output:**
```
  VITE v5.0.11  ready in 432 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**✅ Frontend is ready! Browser should open automatically**

---

## 🧪 Testing Phase 1

### **1. Test Backend API**

```powershell
# Test health endpoint
Invoke-RestMethod -Uri "http://localhost:5000/" -Method Get

# Expected response:
# success  : True
# message  : MindEase API is running
# version  : 1.0.0
# timestamp: 2024-12-06T...
```

---

### **2. Test AI Service**

```powershell
# Test emotion detection
$body = @{
    text = "I feel so happy and excited today!"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/analyze" -Method Post -Body $body -ContentType "application/json"

# Expected response:
# text     : I feel so happy and excited today!
# emotion  : joy
# confidence: 0.95
```

---

### **3. Test Frontend**

1. **Open Browser**: http://localhost:5173

2. **Register a New Account**:
   - Click "Create Account"
   - Fill in:
     - Name: Test User
     - Email: test@example.com
     - Password: password123
   - Click "Register"

3. **Login**:
   - Email: test@example.com
   - Password: password123
   - Click "Login"

4. **Test Chat**:
   - Click "Chat" in navigation
   - Type: "I feel anxious about my exams"
   - Press Enter
   - ✅ Should detect emotion: "anxiety"
   - ✅ Should get AI response

5. **Browse Resources**:
   - Click "Resources" in navigation
   - Should see mental health resources
   - Filter by emotion: "anxiety"
   - ✅ Should see filtered resources

6. **View Dashboard**:
   - Click "Dashboard"
   - Should see user statistics
   - ✅ Recent chats, activities

---

## ✅ Success Checklist

Your Phase 1 is running correctly if:

- ✅ Backend terminal shows "MongoDB Connected Successfully!"
- ✅ AI terminal shows "Application startup complete"
- ✅ Frontend opens in browser at http://localhost:5173
- ✅ You can register a new account
- ✅ You can login with credentials
- ✅ Chat page detects emotions
- ✅ Resources page displays content
- ✅ No error messages in any terminal

---

## 🔧 Common Issues & Fixes

### **Issue 1: MongoDB Connection Failed**

**Error:**
```
MongooseError: Unable to connect to MongoDB
```

**Fix:**
```powershell
# Test MongoDB connection string
$uri = "mongodb+srv://shubhambadgujari076_db_user:2MDn8DPVu9fdQ5Mq@mindease-cluster.lh2fjar.mongodb.net/?appName=mindease-cluster"

# Try connecting with mongosh (if installed)
mongosh $uri

# If mongosh not installed, connection string is valid
# Check internet connection and MongoDB Atlas status
```

---

### **Issue 2: Port Already in Use**

**Error:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Fix:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace XXXX with PID)
taskkill /PID XXXX /F

# Or change port in backend .env
# PORT=5001
```

---

### **Issue 3: AI Model Download Fails**

**Error:**
```
OSError: Can't load model from huggingface.co
```

**Fix:**
```powershell
# Check internet connection
Test-Connection huggingface.co

# Try manual model download
cd mindease-ai
.\venv\Scripts\Activate.ps1

python -c "from transformers import AutoTokenizer, AutoModelForSequenceClassification; AutoTokenizer.from_pretrained('bhadresh-savani/bert-base-go-emotion'); AutoModelForSequenceClassification.from_pretrained('bhadresh-savani/bert-base-go-emotion')"

# Model will be cached for future use
```

---

### **Issue 4: npm install fails**

**Error:**
```
npm ERR! network timeout
```

**Fix:**
```powershell
# Clear npm cache
npm cache clean --force

# Try again with verbose logging
npm install --verbose

# If still fails, try different registry
npm install --registry=https://registry.npmjs.org/
```

---

### **Issue 5: Python venv activation fails**

**Error:**
```
Cannot be loaded because running scripts is disabled
```

**Fix:**
```powershell
# Allow scripts for current user
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Confirm with 'Y'
# Then activate again
.\venv\Scripts\Activate.ps1
```

---

### **Issue 6: Frontend blank page**

**Fix:**
```powershell
# Check browser console (F12)
# If CORS error, verify backend ALLOWED_ORIGINS

# If API connection error, verify:
echo $env:VITE_API_URL
# Should be: http://localhost:5000/api

# Restart frontend
cd mindease-frontend
npm run dev
```

---

## 📊 Phase 1 API Endpoints

Once running, these endpoints are available:

### **Authentication**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### **Chat**
- `POST /api/chat` - Send chat message (with emotion detection)
- `GET /api/chat/history` - Get chat history

### **Resources**
- `GET /api/resources` - Get all resources
- `GET /api/resources/:id` - Get single resource
- `POST /api/resources/seed` - Seed initial resources

### **Counsellors**
- `GET /api/counsellors` - Get all counsellors
- `GET /api/counsellors/:id` - Get single counsellor

### **Appointments**
- `GET /api/appointments` - Get user appointments
- `POST /api/appointments` - Book appointment
- `PATCH /api/appointments/:id` - Update appointment

### **Forum**
- `GET /api/forum/posts` - Get all posts
- `POST /api/forum/posts` - Create post
- `GET /api/forum/posts/:id` - Get single post
- `POST /api/forum/posts/:id/reply` - Add reply

### **AI Service**
- `POST http://localhost:8000/analyze` - Analyze emotion
- `GET http://localhost:8000/health` - Health check

---

## 📁 Phase 1 Project Structure

```
mindease/
├── mindease-backend/          # Node.js Express API
│   ├── src/
│   │   ├── config/           # Database, Socket.io config
│   │   ├── controllers/      # Business logic
│   │   ├── models/           # MongoDB schemas
│   │   ├── routes/           # API routes
│   │   ├── middleware/       # Auth, error handling
│   │   └── server.js         # Entry point
│   ├── .env                  # Environment variables
│   └── package.json          # Dependencies
│
├── mindease-frontend/         # React + Vite
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── context/          # Auth context
│   │   ├── pages/            # Page components
│   │   ├── utils/            # Utilities
│   │   ├── App.jsx           # Main app
│   │   └── main.jsx          # Entry point
│   ├── .env                  # Environment variables
│   └── package.json          # Dependencies
│
└── mindease-ai/               # Python FastAPI
    ├── app/
    │   ├── models/           # ML model logic
    │   └── routes/           # API routes
    ├── main.py               # Entry point
    ├── requirements.txt      # Python packages
    └── .env                  # Environment variables
```

---

## 🎯 What's Next After Phase 1 Works?

Once Phase 1 is running successfully:

1. ✅ **Verify all features work**
   - Register/Login
   - Chat with emotion detection
   - Browse resources
   - View dashboard

2. ✅ **Seed initial data** (if needed)
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:5000/api/resources/seed" -Method Post
   ```

3. ✅ **Test all API endpoints**
   - Use Postman collection: `postman-collection.json`
   - Or test manually with PowerShell

4. ✅ **Ready for Phase 2**
   - Phase 2 builds on top of Phase 1
   - All Phase 2 features require Phase 1 to be working

---

## 💡 Pro Tips

1. **Keep terminals open** - Don't close them while testing
2. **Wait for AI model** - First start takes 2-3 minutes
3. **Check MongoDB** - Ensure cluster is accessible
4. **Clear browser cache** - If UI doesn't update
5. **Check console logs** - F12 in browser for errors
6. **Use nodemon** - Backend auto-restarts on changes
7. **Use --reload** - AI service auto-restarts on changes

---

## 📚 Additional Resources

- **Full Documentation**: `README.md`
- **API Reference**: `API_TESTING.md`
- **Troubleshooting**: `TROUBLESHOOTING.md`
- **Quick Start**: `QUICK_START.md`
- **Deployment**: `DEPLOYMENT_GUIDE.md`

---

## 🎉 Congratulations!

Once you see all three services running without errors, **Phase 1 is successfully set up!**

You should now have:
- ✅ Backend API running on port 5000
- ✅ AI Service running on port 8000  
- ✅ Frontend UI running on port 5173
- ✅ MongoDB connected and accessible
- ✅ Full authentication system working
- ✅ Emotion detection functional
- ✅ All core features operational

**Now you're ready to proceed with Phase 2!** 🚀

---

**Need help? Check the terminal logs for error messages!**
