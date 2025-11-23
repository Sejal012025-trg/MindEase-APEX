# MindEase Deployment Guide
## Production Deployment for Hackathon

This guide covers deploying MindEase to production using Docker and cloud platforms (Render, Railway, AWS).

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Docker Deployment](#docker-deployment)
3. [Cloud Deployment](#cloud-deployment)
   - [Render Deployment](#render-deployment)
   - [Railway Deployment](#railway-deployment)
   - [AWS Deployment](#aws-deployment)
4. [Environment Variables](#environment-variables)
5. [Database Setup](#database-setup)
6. [Post-Deployment](#post-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Docker** (v20.10+) and **Docker Compose** (v2.0+)
- **Node.js** (v18+) for local testing
- **Python** (v3.10+) for AI service
- **MongoDB Atlas** account (free tier works)
- **Git** for version control

### Required Accounts
- **MongoDB Atlas** - Database hosting (free tier)
- **Render** or **Railway** - Cloud platform (free tier available)
- **GitHub** - Code repository (required for cloud deployment)

---

## Docker Deployment

### Step 1: Clone and Configure

```bash
# Clone the repository
git clone <your-repo-url>
cd mindease

# Copy environment template
cp .env.example .env

# Edit .env with your actual credentials
nano .env
```

### Step 2: Configure Environment Variables

Edit `.env` file:

```env
# MongoDB Atlas
MONGO_URI=mongodb+srv://your_user:your_password@cluster.mongodb.net/mindease?retryWrites=true&w=majority

# JWT Secret (generate a strong one)
JWT_SECRET=your_super_secret_jwt_key_64_characters_minimum

# Production settings
NODE_ENV=production
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

**Generate secure JWT secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Step 3: Build and Run with Docker Compose

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check service status
docker-compose ps
```

Services will be available at:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **AI Service:** http://localhost:8000

### Step 4: Verify Deployment

```bash
# Check backend health
curl http://localhost:5000/api/health

# Check AI service
curl http://localhost:8000/health

# Check frontend
curl http://localhost:3000/health
```

### Docker Commands Reference

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clears cache)
docker-compose down -v

# Rebuild specific service
docker-compose build backend

# View logs for specific service
docker-compose logs -f ai

# Scale a service (e.g., 3 backend instances)
docker-compose up -d --scale backend=3

# Execute command in running container
docker-compose exec backend sh
docker-compose exec ai python -c "import transformers; print(transformers.__version__)"
```

---

## Cloud Deployment

### Render Deployment

Render provides **free hosting** with automatic deployments from GitHub.

#### Step 1: Prepare Repository

1. Push code to GitHub
2. Create `render.yaml` in root (see below)
3. Commit and push

#### Step 2: Create `render.yaml`

```yaml
services:
  # Backend API
  - type: web
    name: mindease-backend
    env: node
    region: oregon
    plan: free
    buildCommand: cd mindease-backend && npm install
    startCommand: cd mindease-backend && node src/server.js
    envVars:
      - key: NODE_ENV
        value: production
      - key: MONGO_URI
        sync: false  # Set in Render dashboard
      - key: JWT_SECRET
        generateValue: true
      - key: AI_SERVICE_URL
        value: https://mindease-ai.onrender.com
    healthCheckPath: /api/health

  # AI Service
  - type: web
    name: mindease-ai
    env: python
    region: oregon
    plan: free
    buildCommand: cd mindease-ai && pip install -r requirements.txt
    startCommand: cd mindease-ai && python start_ai_service.py
    envVars:
      - key: PYTHONUNBUFFERED
        value: 1
    healthCheckPath: /health

  # Frontend (Static Site)
  - type: web
    name: mindease-frontend
    env: static
    region: oregon
    plan: free
    buildCommand: cd mindease-frontend && npm install && npm run build
    staticPublishPath: mindease-frontend/dist
    envVars:
      - key: VITE_API_URL
        value: https://mindease-backend.onrender.com/api
      - key: VITE_SOCKET_URL
        value: https://mindease-backend.onrender.com
```

#### Step 3: Deploy on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will detect `render.yaml` and create services
5. Set environment variables in dashboard:
   - `MONGO_URI` (from MongoDB Atlas)
   - `JWT_SECRET` (copy from local .env or generate new)
   - `OPENAI_API_KEY` (optional)

6. Click **"Apply"** to deploy

**Deployment time:** 5-10 minutes for all services

#### Render Deployment URLs
- Frontend: `https://mindease-frontend.onrender.com`
- Backend: `https://mindease-backend.onrender.com`
- AI Service: `https://mindease-ai.onrender.com`

---

### Railway Deployment

Railway offers **$5 free credit** and easy deployment.

#### Step 1: Install Railway CLI

```bash
npm install -g @railway/cli

# Login
railway login
```

#### Step 2: Initialize Project

```bash
# In project root
railway init

# Link to new project
railway link
```

#### Step 3: Deploy Services

**Backend:**
```bash
cd mindease-backend
railway up
railway variables set MONGO_URI="your_mongo_uri"
railway variables set JWT_SECRET="your_jwt_secret"
railway variables set AI_SERVICE_URL="https://mindease-ai.up.railway.app"
```

**AI Service:**
```bash
cd ../mindease-ai
railway up
railway variables set PYTHONUNBUFFERED=1
```

**Frontend:**
```bash
cd ../mindease-frontend
railway up
railway variables set VITE_API_URL="https://mindease-backend.up.railway.app/api"
railway variables set VITE_SOCKET_URL="https://mindease-backend.up.railway.app"
```

#### Step 4: Configure Domains

1. Go to [Railway Dashboard](https://railway.app/dashboard)
2. Click each service → **Settings** → **Generate Domain**
3. Note the URLs and update cross-service environment variables

**Railway Deployment URLs:**
- Backend: `https://mindease-backend.up.railway.app`
- AI: `https://mindease-ai.up.railway.app`
- Frontend: `https://mindease-frontend.up.railway.app`

---

### AWS Deployment (Advanced)

For scalable production deployment using AWS ECS (Elastic Container Service).

#### Prerequisites
- AWS Account
- AWS CLI installed and configured
- ECR (Elastic Container Registry) repositories created

#### Step 1: Push Images to ECR

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Tag images
docker tag mindease-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/mindease-backend:latest
docker tag mindease-ai:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/mindease-ai:latest
docker tag mindease-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/mindease-frontend:latest

# Push images
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/mindease-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/mindease-ai:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/mindease-frontend:latest
```

#### Step 2: Create ECS Task Definitions

Create task definitions for each service in AWS ECS console with:
- Container image URLs from ECR
- Environment variables
- Port mappings (5000, 8000, 80)
- Resource limits (512 CPU, 1GB memory)

#### Step 3: Create ECS Services

1. Create ECS Cluster
2. Create services for backend, AI, and frontend
3. Configure Application Load Balancer
4. Set up auto-scaling policies

#### Step 4: Configure Domain

- Use **Route 53** for DNS
- Set up **CloudFront** CDN for frontend
- Configure **ACM** SSL certificates

**Cost Estimate:** $20-50/month depending on usage

---

## Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/mindease` |
| `JWT_SECRET` | Secret for JWT signing | `64-character-random-string` |
| `NODE_ENV` | Environment mode | `production` |
| `AI_SERVICE_URL` | AI service endpoint | `http://localhost:8000` |
| `VITE_API_URL` | Backend API endpoint | `http://localhost:5000/api` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for enhanced AI | None (falls back to BERT only) |
| `PORT` | Backend server port | `5000` |
| `ALLOWED_ORIGINS` | CORS allowed origins | `http://localhost:3000` |
| `JWT_EXPIRE` | JWT expiration time | `30d` |

### Security Best Practices

1. **Never commit `.env` files** to version control
2. Use **different JWT secrets** for dev/prod
3. Generate JWT secret with **minimum 64 characters**
4. Rotate secrets **every 90 days** in production
5. Use **environment-specific** MongoDB databases

---

## Database Setup

### MongoDB Atlas Configuration

#### Step 1: Create Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free tier cluster (M0 Sandbox)
3. Choose cloud provider and region
4. Wait 5-10 minutes for cluster creation

#### Step 2: Create Database User

1. Go to **Database Access**
2. Click **Add New Database User**
3. Username: `mindease_prod_user`
4. Password: Generate strong password
5. Grant **Atlas Admin** privileges

#### Step 3: Whitelist IP Addresses

1. Go to **Network Access**
2. Click **Add IP Address**
3. For cloud deployment: Add `0.0.0.0/0` (allow all)
4. For local: Add your current IP

⚠️ **Security Note:** In production, whitelist only your cloud provider's IP ranges.

#### Step 4: Get Connection String

1. Go to **Clusters** → **Connect**
2. Choose **Connect your application**
3. Copy connection string
4. Replace `<password>` with actual password
5. Replace `myFirstDatabase` with `mindease`

Example:
```
mongodb+srv://mindease_prod_user:SecureP@ss123@cluster0.abc123.mongodb.net/mindease?retryWrites=true&w=majority
```

### Database Seeding

After deployment, seed demo data:

```bash
# SSH into backend container/server
cd mindease-backend

# Run seed script
node seed-demo-data.js

# Or via API (if endpoint created)
curl -X POST https://your-backend-url/api/admin/seed-demo \
  -H "Authorization: Bearer <admin_token>"
```

---

## Post-Deployment

### 1. Health Checks

Verify all services are running:

```bash
# Backend
curl https://your-backend-url/api/health

# AI Service
curl https://your-ai-url/health

# Frontend (in browser)
https://your-frontend-url
```

Expected responses:
- Backend: `{"success": true, "status": "healthy"}`
- AI: `{"status": "online", "emotion_model": "bhadresh-savani/bert-base-go-emotion"}`
- Frontend: Loads React app

### 2. Create Admin User

```bash
# Method 1: Run create-admin script
node mindease-backend/create-admin.js

# Method 2: Register via API and manually update role in MongoDB
curl -X POST https://your-backend-url/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@mindease.com",
    "password": "SecureAdmin123!",
    "role": "admin"
  }'
```

### 3. Test Key Features

1. **User Registration & Login**
   - Register new user
   - Login and get JWT token
   - Access protected routes

2. **AI Emotion Detection**
   - Send chat message
   - Verify emotion analysis
   - Check AI response quality

3. **Counselor Booking**
   - View counselor availability
   - Book appointment
   - Verify confirmation

4. **Admin Dashboard**
   - Login as admin
   - View analytics
   - Check emotion trends

5. **Mood Tracking**
   - Log mood entry
   - View mood history
   - Check mood summary

6. **Recommendations**
   - Get personalized resources
   - Test emotion-based recommendations
   - Mark resources as helpful

### 4. Performance Optimization

#### Frontend
```bash
# Enable production build optimizations
npm run build

# Analyze bundle size
npm run build -- --mode analyze
```

#### Backend
- Enable **compression** middleware
- Add **Redis** caching for analytics
- Implement **rate limiting**

#### AI Service
- Cache model embeddings
- Use **batch inference** for recommendations
- Add **connection pooling**

### 5. Monitoring Setup

#### Render
- Built-in logs: `https://dashboard.render.com/logs`
- Metrics: CPU, memory, response times

#### Railway
- View logs: `railway logs`
- Metrics dashboard in Railway app

#### Custom Monitoring
```bash
# Add application monitoring (optional)
npm install @sentry/node  # Error tracking
npm install prom-client    # Prometheus metrics
```

### 6. Set Up CI/CD

#### GitHub Actions (`.github/workflows/deploy.yml`)

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Render
        run: |
          curl -X POST https://api.render.com/deploy/srv-xxx
        env:
          RENDER_API_KEY: ${{ secrets.RENDER_API_KEY }}
```

---

## Troubleshooting

### Common Issues

#### 1. MongoDB Connection Failed

**Error:** `MongoNetworkError: connection timed out`

**Solutions:**
- Verify IP is whitelisted (use `0.0.0.0/0` for cloud)
- Check MongoDB Atlas credentials
- Ensure connection string format is correct
- Test connection: `mongosh "your_connection_string"`

#### 2. CORS Errors

**Error:** `Access-Control-Allow-Origin` missing

**Solutions:**
- Update `ALLOWED_ORIGINS` in backend `.env`
- Add frontend URL to CORS whitelist
- Check if `credentials: true` is set in frontend axios config

```javascript
// Frontend: src/config/axios.js
axios.defaults.withCredentials = true;
```

#### 3. AI Model Download Timeout

**Error:** `Model download timeout` or `Connection timed out`

**Solutions:**
- Increase Docker build timeout
- Pre-download models in Dockerfile
- Use model cache volume

```dockerfile
# Pre-download models during build
RUN python -c "from transformers import pipeline; pipeline('text-classification', model='bhadresh-savani/bert-base-go-emotion')"
```

#### 4. JWT Token Invalid

**Error:** `JsonWebTokenError: invalid signature`

**Solutions:**
- Ensure same `JWT_SECRET` across deployments
- Check token expiration (`JWT_EXPIRE`)
- Clear frontend localStorage and re-login

#### 5. Port Already in Use

**Error:** `EADDRINUSE: address already in use :::5000`

**Solutions:**
```bash
# Find process using port
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows

# Or use different port
PORT=5001 npm start
```

#### 6. Docker Build Failures

**Error:** `failed to solve with frontend dockerfile.v0`

**Solutions:**
- Check Dockerfile syntax
- Verify `.dockerignore` isn't excluding required files
- Clear Docker cache: `docker system prune -a`
- Build without cache: `docker-compose build --no-cache`

#### 7. Environment Variables Not Loading

**Error:** `undefined` or `null` for env variables

**Solutions:**
- Verify `.env` file location (must be in project root for docker-compose)
- Check variable names match exactly
- Restart services after env changes
- Use `printenv` to debug in container:

```bash
docker-compose exec backend sh -c 'printenv | grep MONGO'
```

---

## Scaling Considerations

### Horizontal Scaling

For handling increased traffic:

1. **Backend:** Scale to multiple instances
   ```bash
   docker-compose up -d --scale backend=3
   ```

2. **Load Balancer:** Use nginx or cloud LB
   ```nginx
   upstream backend_servers {
       server backend1:5000;
       server backend2:5000;
       server backend3:5000;
   }
   ```

3. **Session Storage:** Use Redis for JWT/sessions
   ```bash
   docker run -d --name redis redis:alpine
   ```

### Vertical Scaling

Increase resources for AI service:

```yaml
# docker-compose.yml
services:
  ai:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
```

---

## Cost Optimization

### Free Tier Usage

| Platform | Backend | AI Service | Frontend | Database |
|----------|---------|-----------|----------|----------|
| **Render** | 750 hours/month | 750 hours/month | Unlimited | MongoDB Atlas Free |
| **Railway** | $5 credit | $5 credit | $5 credit | MongoDB Atlas Free |
| **Heroku** | Not recommended | Not recommended | - | MongoDB Atlas Free |

### Recommended Setup for Hackathon

- **Render:** Backend + AI Service (free tier)
- **Vercel/Netlify:** Frontend (free tier, faster CDN)
- **MongoDB Atlas:** Database (free M0 tier)

**Total Cost:** $0/month ✅

---

## Security Checklist

Before going live:

- [ ] Generate strong JWT secret (64+ characters)
- [ ] Enable HTTPS/SSL certificates
- [ ] Set restrictive CORS origins (no `*`)
- [ ] Whitelist specific IP ranges for MongoDB
- [ ] Add rate limiting to API endpoints
- [ ] Enable helmet.js security headers
- [ ] Sanitize user inputs
- [ ] Hash sensitive data (passwords already hashed with bcrypt)
- [ ] Add API authentication for admin routes
- [ ] Enable MongoDB encryption at rest
- [ ] Set up error monitoring (Sentry)
- [ ] Add request logging (Morgan)
- [ ] Implement API versioning
- [ ] Add input validation (Joi/Zod)

---

## Backup and Recovery

### Database Backups

**MongoDB Atlas** (Automated):
- Free tier: 2-day backup retention
- Paid: Continuous backups

**Manual Backup:**
```bash
mongodump --uri="your_mongo_uri" --out=./backup

# Restore
mongorestore --uri="your_mongo_uri" ./backup
```

### Application Backups

```bash
# Backup code
git push origin main

# Backup environment variables (encrypted)
gpg -c .env

# Export Docker volumes
docker run --rm -v mindease_ai-models:/data -v $(pwd):/backup alpine tar czf /backup/ai-models-backup.tar.gz -C /data .
```

---

## Next Steps

After successful deployment:

1. ✅ **Monitor logs** for errors
2. ✅ **Test all features** in production
3. ✅ **Set up domain** (e.g., mindease.app)
4. ✅ **Enable SSL** (Let's Encrypt)
5. ✅ **Add analytics** (Google Analytics, Mixpanel)
6. ✅ **Create demo account** for judges
7. ✅ **Prepare demo video** (3-5 minutes)
8. ✅ **Write submission** description
9. ✅ **Share feedback form** with users
10. ✅ **Plan scaling strategy** for post-hackathon

---

## Support

If you encounter issues:

1. Check logs: `docker-compose logs -f [service]`
2. Verify environment variables: `docker-compose config`
3. Test individual services: `docker-compose up [service]`
4. Restart services: `docker-compose restart`
5. Rebuild from scratch: `docker-compose down -v && docker-compose up --build`

**Need help?** Open an issue on GitHub or contact the team.

---

## Conclusion

You now have a fully containerized, production-ready deployment of MindEase! 🎉

**Deployment checklist:**
- ✅ Docker containers built
- ✅ Environment variables configured
- ✅ MongoDB Atlas connected
- ✅ Services deployed to cloud
- ✅ Health checks passing
- ✅ Admin user created
- ✅ Demo data seeded

**MindEase is live and ready for hackathon submission! 🚀**
