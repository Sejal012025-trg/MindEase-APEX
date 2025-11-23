# 🔧 MindEase - Troubleshooting Guide

## Common Issues and Solutions

---

## 🐍 AI Service Issues

### Issue: "ModuleNotFoundError: No module named 'transformers'"

**Solution:**
```powershell
cd mindease-ai
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**If still failing:**
```powershell
pip install --upgrade pip
pip install transformers torch fastapi uvicorn pydantic
```

---

### Issue: "Cannot activate virtual environment"

**Solution (Windows PowerShell):**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\venv\Scripts\Activate.ps1
```

**Alternative (Command Prompt):**
```cmd
venv\Scripts\activate.bat
```

---

### Issue: Model download is stuck or very slow

**Solution:**
- This is normal on first run (~500MB download)
- Wait 10-15 minutes
- Model is cached after first download
- Check internet connection

**Alternative - Pre-download model:**
```python
from transformers import pipeline
pipeline("text-classification", model="bhadresh-savani/bert-base-go-emotion")
```

---

### Issue: "Address already in use" (Port 8000)

**Solution:**
```powershell
# Find process using port 8000
Get-NetTCPConnection -LocalPort 8000 | Select-Object -ExpandProperty OwningProcess

# Kill the process
Stop-Process -Id <PROCESS_ID> -Force
```

---

## 🔧 Backend Issues

### Issue: "Cannot connect to MongoDB"

**Solutions:**

1. **Check connection string in .env:**
   ```env
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/mindease
   ```

2. **Verify MongoDB Atlas setup:**
   - Network Access: Add your IP or 0.0.0.0/0
   - Database Access: User has read/write permissions
   - Password doesn't contain special characters (or URL encode them)

3. **Test connection:**
   ```powershell
   # Install MongoDB Compass and test connection string
   ```

---

### Issue: "Port 5000 already in use"

**Solution:**
```powershell
# Find and kill process
Get-NetTCPConnection -LocalPort 5000 | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force
}
```

**Alternative - Change port:**
```env
# In mindease-backend/.env
PORT=5001

# In mindease-frontend/.env
VITE_API_URL=http://localhost:5001/api
```

---

### Issue: "JWT_SECRET is not defined"

**Solution:**
```powershell
cd mindease-backend
# Ensure .env file exists
Copy-Item .env.example .env
# Edit .env and add JWT_SECRET
```

---

### Issue: "bcrypt Error: Illegal arguments"

**Solution:**
```powershell
cd mindease-backend
npm uninstall bcryptjs
npm install bcryptjs@2.4.3
```

---

### Issue: "Cannot find module 'uuid'"

**Solution:**
```powershell
cd mindease-backend
npm install uuid
```

---

## 🎨 Frontend Issues

### Issue: "Failed to fetch" when calling API

**Solutions:**

1. **Ensure backend is running:**
   ```powershell
   # Check if backend is running
   Invoke-RestMethod -Uri "http://localhost:5000/"
   ```

2. **Check CORS configuration:**
   ```javascript
   // backend/src/server.js should have:
   cors({
     origin: ['http://localhost:3000'],
     credentials: true,
   })
   ```

3. **Verify API URL in frontend .env:**
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

---

### Issue: "Tailwind styles not working"

**Solution:**
```powershell
cd mindease-frontend
# Reinstall dependencies
Remove-Item -Recurse -Force node_modules
npm install
npm run dev
```

---

### Issue: "React Router not working"

**Solution:**
```powershell
cd mindease-frontend
npm install react-router-dom@6.21.1
```

---

### Issue: Port 3000 already in use

**Solution:**
```powershell
# Vite will automatically try port 3001
# Or kill the process:
Get-NetTCPConnection -LocalPort 3000 | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force
}
```

---

## 🗄️ Database Issues

### Issue: "Resources not showing up"

**Solution:**
```powershell
# Seed the database
Invoke-RestMethod -Uri "http://localhost:5000/api/resources/seed" -Method Post
```

---

### Issue: "User registration fails with duplicate email"

**Solution:**
- User already exists with that email
- Use different email or delete user from MongoDB
- Or use login instead of register

---

### Issue: "Chat messages not saving"

**Solutions:**

1. **Check if in anonymous mode:**
   - Anonymous mode doesn't save messages
   - Login or register to save chats

2. **Check MongoDB connection:**
   ```powershell
   # Backend logs should show:
   # "✅ MongoDB Connected"
   ```

3. **Check user authentication:**
   - Protected routes require valid JWT token

---

## 🌐 Network Issues

### Issue: "AI Service connection timeout"

**Solutions:**

1. **Ensure AI service is running:**
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:8000/health"
   ```

2. **Check AI_SERVICE_URL in backend .env:**
   ```env
   AI_SERVICE_URL=http://localhost:8000
   ```

3. **Firewall blocking:**
   ```powershell
   # Allow Python through firewall
   # Windows Security > Firewall & network protection
   ```

---

### Issue: "CORS policy blocking requests"

**Solution:**
```javascript
// backend/src/server.js
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
```

---

## 🔐 Authentication Issues

### Issue: "Token expired" error

**Solution:**
- Login again to get new token
- Token expires after 7 days (configurable in .env)

---

### Issue: "Unauthorized" error on protected routes

**Solutions:**

1. **Check if logged in:**
   ```javascript
   // In browser console:
   localStorage.getItem('token')
   ```

2. **Token format:**
   - Should be in format: `Bearer <token>`
   - Check Authorization header

3. **Re-login:**
   - Clear localStorage
   - Login again

---

## 🎯 Emotion Detection Issues

### Issue: Emotion detection returns "neutral" for everything

**Solutions:**

1. **Check AI service is running:**
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:8000/health"
   ```

2. **Model loading:**
   - Wait for "Model loaded successfully!" message
   - First request may take 5-10 seconds

3. **Test directly:**
   ```powershell
   $body = @{ message = "I feel very anxious and scared" } | ConvertTo-Json
   Invoke-RestMethod -Uri "http://localhost:8000/emotion/" -Method Post -Body $body -ContentType "application/json"
   ```

---

### Issue: Low confidence scores

**Expected:**
- Confidence scores vary (0.3 to 0.9 is normal)
- Lower scores mean less certain emotion
- This is normal behavior for NLP models

---

## 🚀 Performance Issues

### Issue: AI responses are slow

**Solutions:**

1. **First request is slow:**
   - Normal for model loading
   - Subsequent requests are faster

2. **System resources:**
   - AI model uses significant RAM/CPU
   - Close other applications

3. **Use GPU (optional):**
   ```powershell
   # Install PyTorch with CUDA support
   pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
   ```

---

### Issue: Frontend is slow to load

**Solution:**
```powershell
cd mindease-frontend
npm run build
npm run preview
# Production build is faster
```

---

## 📦 Dependency Issues

### Issue: npm install fails

**Solutions:**

1. **Clear npm cache:**
   ```powershell
   npm cache clean --force
   npm install
   ```

2. **Delete node_modules:**
   ```powershell
   Remove-Item -Recurse -Force node_modules
   Remove-Item package-lock.json
   npm install
   ```

3. **Update npm:**
   ```powershell
   npm install -g npm@latest
   ```

---

### Issue: pip install fails

**Solutions:**

1. **Upgrade pip:**
   ```powershell
   python -m pip install --upgrade pip
   ```

2. **Install with admin privileges:**
   ```powershell
   # Run PowerShell as Administrator
   cd mindease-ai
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

3. **Install individually:**
   ```powershell
   pip install fastapi
   pip install uvicorn
   pip install transformers
   pip install torch
   ```

---

## 🔍 Debugging Tips

### Enable Detailed Logging

**Backend:**
```javascript
// server.js
import morgan from 'morgan';
app.use(morgan('dev')); // Already enabled
```

**Frontend:**
```javascript
// Add console.logs in services/api.js
console.log('API Request:', config);
console.log('API Response:', response);
```

**AI Service:**
```python
# main.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

---

### Check Service Status

**All Services:**
```powershell
# AI Service
Invoke-RestMethod -Uri "http://localhost:8000/health"

# Backend
Invoke-RestMethod -Uri "http://localhost:5000/api/health"

# Frontend
Start-Process "http://localhost:3000"
```

---

### Browser Developer Tools

1. **Open DevTools:** F12 or Ctrl+Shift+I
2. **Console tab:** Check for JavaScript errors
3. **Network tab:** Check API requests/responses
4. **Application tab:** Check localStorage for token

---

## 🆘 Nuclear Options

### Complete Reset

**Backend:**
```powershell
cd mindease-backend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
npm run dev
```

**Frontend:**
```powershell
cd mindease-frontend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
npm run dev
```

**AI Service:**
```powershell
cd mindease-ai
Remove-Item -Recurse -Force venv
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python main.py
```

---

### Clear All Data

**MongoDB:**
```javascript
// In MongoDB Compass or Atlas
// Drop collections: users, chats, resources
// Re-seed: POST http://localhost:5000/api/resources/seed
```

**Browser:**
```javascript
// In browser console
localStorage.clear();
location.reload();
```

---

## 📞 Getting Help

### Check Logs

**Backend logs:**
- Terminal output shows requests and errors
- Look for MongoDB connection status

**AI Service logs:**
- Shows model loading status
- Shows emotion detection requests

**Frontend logs:**
- Browser console (F12)
- Network tab for API calls

---

### Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| EADDRINUSE | Port in use | Kill process or change port |
| ECONNREFUSED | Service not running | Start the service |
| MongooseError | DB connection failed | Check connection string |
| 401 Unauthorized | Invalid/missing token | Re-login |
| 404 Not Found | Wrong endpoint | Check API URL |
| CORS Error | CORS not configured | Check CORS settings |

---

## ✅ Pre-Flight Checklist

Before starting, verify:

- [ ] Node.js installed (`node --version`)
- [ ] Python installed (`python --version`)
- [ ] MongoDB Atlas account created
- [ ] Connection string obtained
- [ ] All .env files configured
- [ ] Dependencies installed
- [ ] Ports 3000, 5000, 8000 available

---

## 🎯 Quick Fixes

### Services won't start
```powershell
# Restart in order:
# 1. AI Service
# 2. Backend
# 3. Frontend
```

### Can't login
```powershell
# Clear localStorage and re-register
# In browser console:
localStorage.clear();
location.reload();
```

### Resources not loading
```powershell
# Re-seed database
Invoke-RestMethod -Uri "http://localhost:5000/api/resources/seed" -Method Post
```

---

**Still having issues? Check the main README.md and SETUP_GUIDE.md for detailed instructions!**

---

Last Updated: November 11, 2025
