# 🚀 MindEase Deployment Guide

## Complete Production Deployment Strategy

### 📋 Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Deployment Options](#deployment-options)
3. [MongoDB Atlas Setup](#mongodb-atlas-setup)
4. [Backend Deployment](#backend-deployment)
5. [AI Service Deployment](#ai-service-deployment)
6. [Frontend Deployment](#frontend-deployment)
7. [Environment Configuration](#environment-configuration)
8. [Security Best Practices](#security-best-practices)
9. [Monitoring & Logging](#monitoring--logging)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 Pre-Deployment Checklist

### Code Preparation
- [ ] All dependencies installed and tested locally
- [ ] Environment variables configured for all services
- [ ] Database seeded with initial resources
- [ ] All tests passing
- [ ] Build processes verified
- [ ] Git repository cleaned (.gitignore working)
- [ ] Sensitive data removed from code
- [ ] API keys and secrets secured

### Documentation
- [ ] README.md complete
- [ ] API documentation updated
- [ ] Environment variables documented
- [ ] Setup instructions verified
- [ ] Known issues documented

### Testing
- [ ] All API endpoints tested
- [ ] Authentication flow tested
- [ ] Chat functionality tested
- [ ] Resource filtering tested
- [ ] Error handling verified
- [ ] CORS configuration tested

---

## 🌐 Deployment Options

### Recommended Stack

| Service | Platform | Why |
|---------|----------|-----|
| **Frontend** | Vercel / Netlify | Free tier, automatic deployments, global CDN |
| **Backend** | Railway / Render | Free tier, easy Node.js deployment, MongoDB support |
| **AI Service** | Railway / Render | Python support, sufficient resources for ML |
| **Database** | MongoDB Atlas | Free tier (512MB), managed service, backups |

### Alternative Options

#### Budget-Friendly
- **Heroku** (Backend + AI): Easy deployment, free dynos
- **Netlify** (Frontend): Excellent React support
- **MongoDB Atlas** (Database): Free forever tier

#### Scalable Production
- **AWS**: EC2 for backend/AI, S3 + CloudFront for frontend, DocumentDB
- **Google Cloud**: App Engine, Cloud Run, Firebase Hosting
- **Azure**: App Service, Azure Functions, Cosmos DB

#### Self-Hosted
- **VPS** (DigitalOcean, Linode): Full control, $5-10/month
- **Docker Compose**: All services containerized
- **Kubernetes**: For large-scale deployments

---

## 🗄️ MongoDB Atlas Setup

### Step 1: Create Account
```
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create new project: "MindEase"
```

### Step 2: Create Cluster
```
1. Click "Build a Database"
2. Choose FREE tier (M0 Sandbox)
3. Select cloud provider: AWS/Google/Azure
4. Choose region closest to backend deployment
5. Cluster name: "mindease-cluster"
6. Create cluster (takes 3-5 minutes)
```

### Step 3: Configure Security
```
1. Database Access:
   - Create database user
   - Username: mindease-admin
   - Password: Generate secure password
   - Database User Privileges: Read/Write to any database
   
2. Network Access:
   - Add IP Address
   - Option 1: Allow access from anywhere (0.0.0.0/0) - for development
   - Option 2: Add specific IPs - for production
```

### Step 4: Get Connection String
```
1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Driver: Node.js, Version: 4.1 or later
4. Copy connection string:
   mongodb+srv://mindease-admin:<password>@mindease-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
5. Replace <password> with your actual password
6. Add database name: /mindease before ?retryWrites
```

### Step 5: Test Connection
```powershell
# In mindease-backend directory
$env:MONGO_URI="your_connection_string_here"
npm run dev

# You should see: "MongoDB Connected Successfully!"
```

---

## 🖥️ Backend Deployment (Railway)

### Step 1: Prepare Code
```powershell
# In mindease-backend directory
# Ensure package.json has start script
# "scripts": {
#   "start": "node src/server.js"
# }

# Create Procfile (for Heroku compatibility)
echo "web: node src/server.js" > Procfile
```

### Step 2: Deploy to Railway

#### Option A: GitHub Integration (Recommended)
```
1. Push code to GitHub repository
2. Go to https://railway.app
3. Sign up with GitHub
4. Click "New Project"
5. Choose "Deploy from GitHub repo"
6. Select your mindease repository
7. Choose mindease-backend folder
8. Click "Deploy"
```

#### Option B: CLI Deployment
```powershell
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
cd mindease-backend
railway init

# Deploy
railway up

# Add environment variables
railway variables set MONGO_URI="your_mongodb_uri"
railway variables set JWT_SECRET="your_jwt_secret"
railway variables set AI_SERVICE_URL="your_ai_service_url"
```

### Step 3: Configure Environment Variables
```
In Railway Dashboard:
1. Go to your project
2. Click "Variables" tab
3. Add:
   - MONGO_URI: mongodb+srv://...
   - JWT_SECRET: your_secret_key_here
   - AI_SERVICE_URL: https://your-ai-service.railway.app
   - ALLOWED_ORIGINS: https://your-frontend.vercel.app
   - PORT: 5000 (Railway auto-assigns, but good to have)
```

### Step 4: Get Backend URL
```
Railway will provide: https://mindease-backend.railway.app
Save this URL for frontend configuration
```

---

## 🤖 AI Service Deployment (Railway)

### Step 1: Prepare Code
```powershell
# In mindease-ai directory
# Ensure requirements.txt is up to date
pip freeze > requirements.txt

# Create Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port $PORT" > Procfile
```

### Step 2: Deploy to Railway
```
Follow same steps as backend deployment:
1. New Project in Railway
2. Deploy from GitHub (select mindease-ai folder)
3. Railway will auto-detect Python and install dependencies
```

### Step 3: Configure Environment Variables
```
In Railway Dashboard:
1. Go to AI service project
2. Add variables:
   - HOST: 0.0.0.0
   - PORT: 8000
   - MODEL_NAME: bhadresh-savani/bert-base-go-emotion
   - LOG_LEVEL: info
```

### Step 4: Increase Memory (if needed)
```
1. Go to project Settings
2. Click "Resources"
3. Increase memory to 2GB (BERT model needs ~1.5GB)
```

### Step 5: Get AI Service URL
```
Railway provides: https://mindease-ai.railway.app
Update backend's AI_SERVICE_URL with this
```

---

## 💻 Frontend Deployment (Vercel)

### Step 1: Prepare Build
```powershell
# In mindease-frontend directory
# Test build locally
npm run build

# Should create dist/ folder with optimized files
```

### Step 2: Configure Environment
Create `.env.production`:
```env
VITE_API_URL=https://mindease-backend.railway.app/api
```

### Step 3: Deploy to Vercel

#### Option A: Vercel CLI
```powershell
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
cd mindease-frontend
vercel

# Follow prompts:
# - Setup and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name: mindease
# - Directory: ./
# - Override settings? No

# Deploy to production
vercel --prod
```

#### Option B: GitHub Integration
```
1. Push code to GitHub
2. Go to https://vercel.com
3. Sign up with GitHub
4. Click "New Project"
5. Import your repository
6. Configure:
   - Framework Preset: Vite
   - Root Directory: mindease-frontend
   - Build Command: npm run build
   - Output Directory: dist
7. Add Environment Variables:
   - VITE_API_URL: https://mindease-backend.railway.app/api
8. Click "Deploy"
```

### Step 4: Configure Domain (Optional)
```
1. In Vercel dashboard, go to project
2. Click "Settings" > "Domains"
3. Add custom domain or use: mindease.vercel.app
```

### Step 5: Update Backend CORS
```
Update backend's ALLOWED_ORIGINS environment variable:
ALLOWED_ORIGINS=https://mindease.vercel.app,http://localhost:5173
```

---

## 🔐 Environment Configuration

### Backend (.env)
```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/mindease?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long_random_string
JWT_EXPIRE=7d

# AI Service
AI_SERVICE_URL=https://mindease-ai.railway.app

# CORS
ALLOWED_ORIGINS=https://mindease.vercel.app,https://www.mindease.com

# Rate Limiting (optional)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### AI Service (.env)
```env
# Server
HOST=0.0.0.0
PORT=8000

# Model
MODEL_NAME=bhadresh-savani/bert-base-go-emotion

# Logging
LOG_LEVEL=info

# Performance
MAX_WORKERS=2
TIMEOUT_KEEP_ALIVE=60
```

### Frontend (.env.production)
```env
# Backend API
VITE_API_URL=https://mindease-backend.railway.app/api

# Analytics (optional)
VITE_GA_TRACKING_ID=UA-XXXXXXXXX-X

# Feature Flags (optional)
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_ANONYMOUS_MODE=true
```

---

## 🔒 Security Best Practices

### 1. Environment Variables
```
✓ Never commit .env files
✓ Use different secrets for dev/staging/production
✓ Rotate JWT secrets periodically
✓ Use strong passwords (min 32 characters)
✓ Store secrets in deployment platform's vault
```

### 2. Database Security
```
✓ Enable authentication
✓ Use connection string encryption
✓ Whitelist IP addresses
✓ Enable audit logs
✓ Regular backups
✓ Implement database indexes
```

### 3. API Security
```
✓ Enable HTTPS only
✓ Configure CORS properly
✓ Implement rate limiting
✓ Validate all inputs
✓ Sanitize user data
✓ Use Helmet.js security headers
```

### 4. Frontend Security
```
✓ Never expose API keys
✓ Use secure token storage
✓ Implement CSP headers
✓ Enable HTTPS
✓ Validate forms client-side
✓ Sanitize displayed content
```

### 5. Code Security
```powershell
# Install security checkers
npm audit
npm audit fix

# Check for vulnerabilities
npx snyk test

# Update dependencies
npm update
```

---

## 📊 Monitoring & Logging

### Backend Monitoring
```javascript
// Add to src/server.js
import morgan from 'morgan';

// Logging middleware
app.use(morgan('combined'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});
```

### Error Tracking
```
Recommended tools:
1. Sentry: https://sentry.io (Free tier)
2. LogRocket: https://logrocket.com
3. Rollbar: https://rollbar.com
```

### Performance Monitoring
```
Railway Dashboard:
- CPU usage
- Memory usage
- Request logs
- Deployment history

Vercel Analytics:
- Page views
- Load times
- Core Web Vitals
```

---

## 🐛 Troubleshooting

### Backend Issues

#### "Cannot connect to MongoDB"
```powershell
# Check connection string
echo $env:MONGO_URI

# Test connection
mongosh "your_connection_string"

# Verify IP whitelist in MongoDB Atlas
# Add 0.0.0.0/0 for testing
```

#### "JWT token invalid"
```
- Ensure JWT_SECRET is set
- Check token expiration
- Verify token format in requests
- Clear localStorage and re-login
```

#### "AI Service timeout"
```
- Check AI_SERVICE_URL is correct
- Increase timeout in backend:
  axios.create({ timeout: 30000 })
- Verify AI service is running
```

### AI Service Issues

#### "Out of memory"
```
- Increase Railway memory allocation
- Use smaller batch sizes
- Optimize model loading
- Consider using model quantization
```

#### "Model loading slow"
```
- First request is slow (model loads)
- Implement model caching
- Use warmer endpoints
- Consider serverless alternatives
```

### Frontend Issues

#### "API requests failing"
```
- Check VITE_API_URL in .env
- Verify CORS settings on backend
- Check browser console for errors
- Test API directly with Postman
```

#### "Build fails"
```powershell
# Clear cache
rm -r node_modules
rm package-lock.json
npm install

# Check Node version
node --version  # Should be 18+

# Rebuild
npm run build
```

### Database Issues

#### "Slow queries"
```
- Add indexes to frequently queried fields
- Use MongoDB Atlas Performance Advisor
- Implement query caching
- Optimize populate() calls
```

---

## 🚀 Quick Deployment Commands

### Full Stack Deploy (All Services)

```powershell
# 1. Backend
cd mindease-backend
railway up
railway variables set MONGO_URI="..." JWT_SECRET="..."

# 2. AI Service
cd ../mindease-ai
railway up

# 3. Frontend
cd ../mindease-frontend
vercel --prod

Write-Host "✓ All services deployed!" -ForegroundColor Green
```

---

## 📝 Post-Deployment Checklist

- [ ] All services accessible via HTTPS
- [ ] Environment variables configured
- [ ] Database connection working
- [ ] Resources seeded
- [ ] Authentication flow tested
- [ ] Chat functionality working
- [ ] Emotion detection accurate
- [ ] Resources loading correctly
- [ ] CORS configured properly
- [ ] Error handling working
- [ ] Monitoring enabled
- [ ] Backups configured
- [ ] Documentation updated
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificates valid

---

## 🎉 Success!

Your MindEase application is now deployed and ready for production use!

### Next Steps
1. Share with users
2. Gather feedback
3. Monitor performance
4. Plan Phase 2 features
5. Scale as needed

**Support**: Contact your deployment platform's support for infrastructure issues.
