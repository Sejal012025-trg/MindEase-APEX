# 🚀 MindEase Setup & Installation Guide

## Complete Step-by-Step Setup Instructions

### Prerequisites Checklist
- ✅ Node.js v18+ installed
- ✅ Python 3.8+ installed
- ✅ MongoDB Atlas account (free tier works)
- ✅ Git installed
- ✅ Code editor (VS Code recommended)

---

## 📋 Part 1: MongoDB Atlas Setup

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free account
   - Create a new cluster (free tier M0)

2. **Configure Database Access**
   - Go to "Database Access" → Add New Database User
   - Choose "Password" authentication
   - Create username and password (save these!)
   - Database User Privileges: "Read and write to any database"

3. **Configure Network Access**
   - Go to "Network Access" → Add IP Address
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Or add your specific IP address

4. **Get Connection String**
   - Go to "Database" → Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `mindease`

Example:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/mindease?retryWrites=true&w=majority
```

---

## 🤖 Part 2: AI Microservice Setup

Open a terminal/PowerShell:

```powershell
# Navigate to AI service directory
cd "d:\VS Code\Acode\mindease-ai"

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# If you get execution policy error, run:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Install dependencies (this will take a few minutes)
pip install -r requirements.txt

# Create .env file
Copy-Item .env.example .env

# Start the AI service
python main.py
```

**Expected Output:**
```
Loading BERT GoEmotions model...
Model loaded successfully!
INFO:     Uvicorn running on http://0.0.0.0:8000
```

✅ **Test the AI Service:**

Open a new PowerShell window:
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/" -Method Get
```

You should see: `{"status":"online","service":"MindEase AI Emotion Detection",...}`

**Keep this terminal open!** The AI service needs to keep running.

---

## 🔧 Part 3: Backend Setup

Open a **NEW** terminal/PowerShell:

```powershell
# Navigate to backend directory
cd "d:\VS Code\Acode\mindease-backend"

# Install dependencies
npm install

# Create .env file
Copy-Item .env.example .env

# Edit .env file with your MongoDB URI
notepad .env
```

**Edit `.env` file:**
```env
PORT=5000
NODE_ENV=development

# Replace with YOUR MongoDB connection string from Part 1
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/mindease?retryWrites=true&w=majority

# Generate a random secret (or use this example)
JWT_SECRET=mindease_super_secret_key_change_in_production_xyz123

JWT_EXPIRE=7d
AI_SERVICE_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:3000
```

**Start the backend:**
```powershell
npm run dev
```

**Expected Output:**
```
✅ MongoDB Connected: cluster0.xxxxx.mongodb.net
📊 Database: mindease
🚀 Server running on port 5000
```

✅ **Test the Backend:**

Open a new PowerShell window:
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/" -Method Get
```

You should see: `{"success":true,"message":"MindEase API is running",...}`

**Keep this terminal open!** The backend needs to keep running.

---

## 🎨 Part 4: Frontend Setup

Open a **NEW** terminal/PowerShell:

```powershell
# Navigate to frontend directory
cd "d:\VS Code\Acode\mindease-frontend"

# Install dependencies
npm install

# Create .env file
Copy-Item .env.example .env

# Start the development server
npm run dev
```

**Expected Output:**
```
VITE v5.0.11  ready in 500 ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

The browser should automatically open to `http://localhost:3000`

✅ **You're Done!** All three services are now running.

---

## 📚 Part 5: Seed Database with Resources

With all services running, open a **NEW** PowerShell window:

```powershell
# Seed mental health resources
Invoke-RestMethod -Uri "http://localhost:5000/api/resources/seed" -Method Post
```

You should see:
```json
{
  "success": true,
  "message": "Resources seeded successfully",
  "count": 20
}
```

---

## 🧪 Part 6: Test the Application

### 1. Register a New Account
1. Browser should be open at http://localhost:3000
2. Click "Sign up"
3. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
4. Click "Create Account"

### 2. Test AI Chat
1. You'll be redirected to the chat page
2. Type a message: "I feel anxious about my exams"
3. Watch the AI detect your emotion and respond empathetically
4. The detected emotion should appear below the bot's response

### 3. Browse Resources
1. Click "Resources" button
2. Filter by emotion: "anxiety"
3. Browse mental health articles and exercises

### 4. Test Anonymous Mode
1. Logout (if logged in)
2. On login page, click "Continue Anonymously"
3. Chat works without saving your identity

---

## 📊 Service Status Check

All three services should be running in separate terminals:

| Service | URL | Status Check |
|---------|-----|--------------|
| AI Service | http://localhost:8000 | `GET /` |
| Backend | http://localhost:5000 | `GET /` |
| Frontend | http://localhost:3000 | Open in browser |

---

## 🐛 Troubleshooting

### AI Service Issues

**Problem:** `ModuleNotFoundError: No module named 'transformers'`
```powershell
# Make sure virtual environment is activated
.\venv\Scripts\Activate.ps1

# Reinstall dependencies
pip install -r requirements.txt
```

**Problem:** Model downloading is slow
- This is normal on first run (downloading ~500MB model)
- Wait 5-10 minutes for the model to download
- Subsequent starts will be faster

### Backend Issues

**Problem:** `MongooseError: Operation failed`
- Check your MongoDB connection string in `.env`
- Verify network access is configured in MongoDB Atlas
- Test connection string in MongoDB Compass

**Problem:** `Port 5000 is already in use`
```powershell
# Change PORT in .env to 5001
# Update frontend .env: VITE_API_URL=http://localhost:5001/api
```

### Frontend Issues

**Problem:** `Failed to fetch` errors
- Ensure backend is running on port 5000
- Check CORS settings in backend
- Verify VITE_API_URL in frontend `.env`

**Problem:** `Port 3000 is already in use`
- Vite will automatically use port 3001
- Or stop the other process using port 3000

---

## 🎯 Quick Test Commands

### Test AI Emotion Detection
```powershell
$body = @{
    message = "I feel so happy today!"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/emotion/" -Method Post -Body $body -ContentType "application/json"
```

### Test User Registration
```powershell
$body = @{
    name = "John Doe"
    email = "john@example.com"
    password = "password123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

### Test Chat (requires token from registration)
```powershell
$body = @{
    message = "I need help with stress"
} | ConvertTo-Json

$headers = @{
    Authorization = "Bearer YOUR_JWT_TOKEN_HERE"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/chat" -Method Post -Body $body -ContentType "application/json" -Headers $headers
```

---

## 🔄 Restarting Services

If you need to restart:

### Stop All Services
Press `Ctrl + C` in each terminal window

### Start Again
```powershell
# Terminal 1 - AI Service
cd "d:\VS Code\Acode\mindease-ai"
.\venv\Scripts\Activate.ps1
python main.py

# Terminal 2 - Backend
cd "d:\VS Code\Acode\mindease-backend"
npm run dev

# Terminal 3 - Frontend
cd "d:\VS Code\Acode\mindease-frontend"
npm run dev
```

---

## 📦 Production Build

### Build Frontend
```powershell
cd mindease-frontend
npm run build
# Output will be in 'dist' folder
```

### Backend for Production
```powershell
cd mindease-backend
# Update NODE_ENV=production in .env
npm start
```

---

## 🆘 Need Help?

If you encounter issues:

1. **Check all services are running** in separate terminals
2. **Verify .env files** are configured correctly
3. **Check MongoDB Atlas** network access and credentials
4. **Review error messages** carefully
5. **Check port conflicts** (5000, 8000, 3000)

---

## ✅ Success Checklist

- [ ] MongoDB Atlas cluster created and connected
- [ ] AI service running on port 8000
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Resources seeded successfully
- [ ] Can register/login users
- [ ] Chat detects emotions correctly
- [ ] Resources page loads content

---

**Congratulations! 🎉 MindEase is now fully operational!**

Start chatting and exploring mental health resources!
