# 📘 MindEase - Complete Project Guide

> **Everything you need to know to run, develop, and understand the MindEase platform**

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Architecture](#-architecture)
3. [Technology Stack](#-technology-stack)
4. [Project Structure](#-project-structure)
5. [Installation & Setup](#-installation--setup)
6. [Environment Configuration](#-environment-configuration)
7. [Running the Project](#-running-the-project)
8. [User Roles & Authentication](#-user-roles--authentication)
9. [How to Access All Pages](#-how-to-access-all-pages)
10. [Complete Flow Walkthrough](#-complete-flow-walkthrough)
11. [API Endpoints Reference](#-api-endpoints-reference)
12. [Database Schema](#-database-schema)
13. [Development Guide](#-development-guide)
14. [Testing](#-testing)
15. [Deployment](#-deployment)
16. [Troubleshooting](#-troubleshooting)

---

## 🎯 Project Overview

**MindEase** is an AI-powered mental health support platform for students, featuring:

### **Phase 1: Core Features**
- User authentication (Student/Admin roles)
- AI chatbot with emotion detection
- Mental health resource library
- Anonymous mode for privacy

### **Phase 2: Enhanced Features**
- Real-time counselor booking system
- Community forum with replies and upvoting
- Admin dashboard with analytics
- Wellness tools (breathing exercises, journaling)
- Push notifications

### **Phase 3: Advanced Features**
- Admin analytics dashboard (8 visualization charts)
- Mood tracking system (14 emotion types)
- AI-powered personalized recommendations
- Docker containerization
- Multi-platform deployment guides

**Total Features:** 25+ major features across 3 phases

---

## 🏗️ Architecture

### **Microservices Architecture:**

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│                 │      │                 │      │                 │
│   FRONTEND      │─────▶│    BACKEND      │─────▶│   AI SERVICE    │
│   React + Vite  │      │  Node.js/Express│      │  Python/FastAPI │
│   Port: 3000    │      │   Port: 5000    │      │   Port: 8000    │
│                 │      │                 │      │                 │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │                 │
                         │  MONGODB ATLAS  │
                         │   Cloud Database│
                         │                 │
                         └─────────────────┘
```

### **Communication Flow:**
1. **User** → Frontend (React UI)
2. **Frontend** → Backend (REST API calls via Axios)
3. **Backend** → MongoDB (Database operations via Mongoose)
4. **Backend** → AI Service (Emotion detection & recommendations)
5. **AI Service** → Backend → Frontend (Results returned)

---

## 💻 Technology Stack

### **Frontend:**
- **Framework:** React 18
- **Build Tool:** Vite 5.4.21
- **Routing:** React Router 6
- **Styling:** Tailwind CSS 3
- **HTTP Client:** Axios
- **Charts:** Recharts 2.x
- **Animations:** Framer Motion 11.x
- **Date Handling:** date-fns 3.x
- **Icons:** React Icons

### **Backend:**
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Authentication:** JWT + bcryptjs
- **Real-time:** Socket.io
- **Validation:** Express Validator
- **Security:** Helmet, CORS
- **Module System:** ES Modules (import/export)

### **AI Service:**
- **Language:** Python 3.10+
- **Framework:** FastAPI
- **ML Models:**
  - BERT Emotion Detection: `bhadresh-savani/bert-base-go-emotion`
  - Recommendations: `all-MiniLM-L6-v2` (sentence-transformers)
- **Libraries:** transformers, torch, sentence-transformers
- **Server:** Uvicorn

### **DevOps:**
- **Containerization:** Docker + Docker Compose
- **Web Server:** Nginx (for frontend)
- **Version Control:** Git
- **Package Manager:** npm (Node), pip (Python)

---

## 📁 Project Structure

```
Acode/
├── mindease-backend/              # Node.js Backend
│   ├── src/
│   │   ├── controllers/           # Business logic
│   │   │   ├── authController.js
│   │   │   ├── chatController.js
│   │   │   ├── resourceController.js
│   │   │   ├── counselorController.js
│   │   │   ├── appointmentController.js
│   │   │   ├── forumController.js
│   │   │   ├── adminController.js
│   │   │   ├── adminInsightsController.js  # Phase 3
│   │   │   ├── moodController.js           # Phase 3
│   │   │   └── recommendationController.js # Phase 3
│   │   ├── models/                # Database schemas
│   │   │   ├── User.js
│   │   │   ├── Chat.js
│   │   │   ├── Resource.js
│   │   │   ├── Counselor.js
│   │   │   ├── Appointment.js
│   │   │   ├── ForumPost.js
│   │   │   └── MoodEntry.js       # Phase 3
│   │   ├── routes/                # API routes
│   │   │   ├── authRoutes.js
│   │   │   ├── chatRoutes.js
│   │   │   ├── resourceRoutes.js
│   │   │   ├── counselorRoutes.js
│   │   │   ├── appointmentRoutes.js
│   │   │   ├── forumRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   ├── adminInsightsRoutes.js     # Phase 3
│   │   │   ├── moodRoutes.js              # Phase 3
│   │   │   └── recommendationRoutes.js    # Phase 3
│   │   ├── middleware/
│   │   │   └── auth.js            # JWT authentication
│   │   ├── config/
│   │   │   └── db.js              # MongoDB connection
│   │   └── server.js              # Express app entry
│   ├── .env                       # Environment variables
│   ├── .env.example
│   ├── package.json
│   ├── Dockerfile                 # Phase 3
│   └── .dockerignore              # Phase 3
│
├── mindease-frontend/             # React Frontend
│   ├── src/
│   │   ├── pages/                 # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Chat/
│   │   │   │   └── EnhancedAIChat.jsx
│   │   │   ├── Counseling/
│   │   │   │   ├── CounselorList.jsx
│   │   │   │   └── BookingForm.jsx
│   │   │   ├── Forum/
│   │   │   │   ├── ForumHome.jsx
│   │   │   │   ├── PostDetail.jsx
│   │   │   │   └── CreatePost.jsx
│   │   │   ├── Appointments/
│   │   │   │   └── MyAppointments.jsx
│   │   │   ├── Admin/
│   │   │   │   └── AdminDashboard.jsx
│   │   │   ├── AdminAnalytics.jsx      # Phase 3
│   │   │   ├── MoodJournal.jsx         # Phase 3
│   │   │   └── RecommendationsPage.jsx # Phase 3
│   │   ├── components/            # Reusable components
│   │   │   ├── Charts/            # Phase 3 chart components
│   │   │   │   ├── EmotionTrendChart.jsx
│   │   │   │   ├── SentimentHeatmap.jsx
│   │   │   │   ├── UserActivityChart.jsx
│   │   │   │   ├── CounsellingMetricsCard.jsx
│   │   │   │   ├── MoodDistributionChart.jsx
│   │   │   │   ├── UserGrowthChart.jsx
│   │   │   │   ├── AIUsageStats.jsx
│   │   │   │   ├── ResourceEngagementTable.jsx
│   │   │   │   ├── MoodHistoryChart.jsx
│   │   │   │   └── MoodSummaryCard.jsx
│   │   │   └── ResourceCard.jsx   # Enhanced in Phase 3
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Auth state management
│   │   ├── utils/
│   │   ├── App.jsx                # Main app + routing
│   │   └── main.jsx               # Entry point
│   ├── .env                       # Environment variables
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── Dockerfile                 # Phase 3
│   ├── nginx.conf                 # Phase 3
│   └── .dockerignore              # Phase 3
│
├── mindease-ai/                   # Python AI Service
│   ├── main.py                    # FastAPI app
│   ├── recommendation.py          # Phase 3 recommendation engine
│   ├── requirements.txt
│   ├── .env
│   ├── .env.example
│   ├── Dockerfile                 # Phase 3
│   └── .dockerignore              # Phase 3
│
├── docker-compose.yml             # Phase 3 - Orchestration
├── .env.example                   # Root environment template
│
└── Documentation/                 # Project documentation
    ├── PROJECT_GUIDE.md           # This file
    ├── PHASE3_COMPLETE.md
    ├── PHASE3_README.md
    ├── PHASE3_TESTING_GUIDE.md
    ├── DEPLOYMENT.md
    └── QUICK_START.md
```

---

## 🚀 Installation & Setup

### **Prerequisites:**

1. **Node.js 18+**
   - Download: https://nodejs.org
   - Verify: `node --version` (should show v18.x or higher)

2. **Python 3.10+**
   - Download: https://www.python.org/downloads/
   - Verify: `python --version` (should show 3.10.x or higher)

3. **MongoDB Atlas Account (FREE)**
   - Sign up: https://www.mongodb.com/cloud/atlas
   - Create a FREE M0 cluster

4. **Git** (optional, for cloning)
   - Download: https://git-scm.com

---

### **Step-by-Step Installation:**

#### **1. Clone or Download Project**

```powershell
# If using Git
git clone https://github.com/Shu0706/Acode.git
cd Acode

# Or download ZIP and extract
```

---

#### **2. Set Up MongoDB Atlas**

**A. Create Cluster:**
1. Go to https://mongodb.com/cloud/atlas
2. Sign up/login
3. Create new cluster:
   - **Tier:** FREE M0 (512MB)
   - **Provider:** AWS/Azure/GCP (choose closest region)
   - **Name:** mindease-cluster

**B. Configure Database Access:**
1. Go to **Database Access** (left sidebar)
2. Click **Add New Database User**
3. **Username:** `mindease-admin` (or any name)
4. **Password:** Generate secure password (SAVE IT!)
5. **Role:** Atlas Admin (or Read/Write to any database)
6. Click **Add User**

**C. Configure Network Access:**
1. Go to **Network Access** (left sidebar)
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (0.0.0.0/0)
   - ⚠️ For production, restrict to specific IPs
4. Click **Confirm**

**D. Get Connection String:**
1. Go to **Database** → Click **Connect** on your cluster
2. Choose **Connect your application**
3. **Driver:** Node.js
4. **Version:** 4.1 or later
5. Copy connection string (looks like):
   ```
   mongodb+srv://mindease-admin:<password>@mindease-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<password>` with your actual password
7. Add database name `/mindease` before the `?`:
   ```
   mongodb+srv://mindease-admin:YourPassword@mindease-cluster.xxxxx.mongodb.net/mindease?retryWrites=true&w=majority
   ```

**✅ Save this connection string - you'll need it in .env!**

---

#### **3. Install Backend Dependencies**

```powershell
cd mindease-backend
npm install
```

**Expected output:**
- Installs ~50 packages
- Should take 1-2 minutes

**Packages installed:**
- express, mongoose, jsonwebtoken, bcryptjs
- socket.io, cors, helmet, dotenv
- And more...

---

#### **4. Install Frontend Dependencies**

```powershell
cd ../mindease-frontend
npm install
```

**Expected output:**
- Installs ~200 packages (React + dependencies)
- Should take 2-3 minutes

**Packages installed:**
- react, react-dom, react-router-dom
- axios, tailwindcss, recharts, framer-motion
- vite, and more...

---

#### **5. Install AI Service Dependencies**

```powershell
cd ../mindease-ai
pip install -r requirements.txt
```

**Expected output:**
- Installs ~20 packages
- Should take 3-5 minutes (PyTorch is large)

**Packages installed:**
- fastapi, uvicorn, transformers
- torch, sentence-transformers
- And more...

**⚠️ Note:** First run will download AI models (~500MB)

---

## ⚙️ Environment Configuration

### **Backend .env File**

Create `mindease-backend/.env`:

```env
# MongoDB Connection
MONGO_URI=mongodb+srv://mindease-admin:YourPassword@mindease-cluster.xxxxx.mongodb.net/mindease?retryWrites=true&w=majority

# JWT Secret (MUST be 32+ characters)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars-here

# Server Port
PORT=5000

# AI Service URL
AI_SERVICE_URL=http://localhost:8000

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# Node Environment
NODE_ENV=development
```

**How to generate JWT_SECRET:**
```powershell
# In PowerShell, run:
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})

# Example output: aB3dE9fGhI2jKlM4nOpQ7rStU1vWxYz6
# Copy and paste into JWT_SECRET
```

---

### **Frontend .env File**

Create `mindease-frontend/.env`:

```env
# Backend API URL
VITE_API_URL=http://localhost:5000/api
```

**⚠️ Important:** Must start with `VITE_` for Vite to expose it to browser

---

### **AI Service .env File**

Create `mindease-ai/.env`:

```env
# Model Configuration
MODEL_NAME=bhadresh-savani/bert-base-go-emotion
RECOMMENDATION_MODEL=all-MiniLM-L6-v2

# Server Port
PORT=8000
```

**✅ This file can stay as-is, no changes needed!**

---

## 🏃 Running the Project

### **Option 1: Manual Start (3 Terminals)**

**Terminal 1 - Backend:**
```powershell
cd mindease-backend
npm run dev
```

**Expected output:**
```
Server running on port 5000
MongoDB Connected Successfully!
Socket.IO initialized
```

**Wait for "MongoDB Connected Successfully!" before proceeding**

---

**Terminal 2 - AI Service:**
```powershell
cd mindease-ai
python -m uvicorn main:app --reload
```

**Expected output (first time):**
```
Downloading model: bhadresh-savani/bert-base-go-emotion (438MB)
This may take 2-3 minutes...
✓ Model loaded successfully
Downloading recommendation model: all-MiniLM-L6-v2 (80MB)
✓ Recommendation model loaded
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

**⚠️ First request will be slow (~30s) as models load into memory**

---

**Terminal 3 - Frontend:**
```powershell
cd mindease-frontend
npm run dev
```

**Expected output:**
```
VITE v5.4.21  ready in 523 ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
➜  press h to show help
```

**Browser should auto-open at http://localhost:3000**

---

### **Option 2: Docker (All services at once)**

```powershell
# Make sure Docker Desktop is running

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Expected output:
# NAME                  STATUS         PORTS
# acode-backend-1       Up (healthy)   5000->5000
# acode-ai-1            Up (healthy)   8000->8000
# acode-frontend-1      Up             3000->80
```

**Access:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- AI Service: http://localhost:8000

**Stop services:**
```powershell
docker-compose down
```

---

### **Verify All Services Are Running:**

```powershell
# Check Backend
Invoke-RestMethod -Uri "http://localhost:5000/api/health"
# Should return: { "status": "ok", "message": "Backend is healthy" }

# Check AI Service
Invoke-RestMethod -Uri "http://localhost:8000/health"
# Should return: { "status": "healthy" }

# Check Frontend (open in browser)
# Navigate to: http://localhost:3000
```

---

## 👤 User Roles & Authentication

### **User Roles:**

#### **1. Student (Default Role)**
**Access:**
- Dashboard
- AI Chat Support
- Mental Health Resources
- Mood Journal (Phase 3)
- AI Recommendations (Phase 3)
- Counselor Booking
- Community Forum
- My Appointments
- Wellness Tools (Breathing, Journaling)
- User Profile
- Notifications

**Cannot Access:**
- Admin Dashboard
- Admin Analytics
- Counselor Seeding

---

#### **2. Admin (Elevated Role)**
**Access:**
- Everything Students can access, PLUS:
- Admin Dashboard (user/post/appointment management)
- Admin Analytics Dashboard (Phase 3)
  - Emotion trends chart
  - Mood distribution
  - User growth analytics
  - Sentiment heatmap
  - Counselling metrics
  - AI usage statistics
  - Resource engagement data
- Counselor Management (seed, edit, delete)
- View all user chats (for moderation)
- Forum moderation (delete posts)
- Appointment oversight

---

### **Pre-created Accounts:**

#### **Admin Account:**
```
Email: admin@mindease.com
Password: admin123
Role: admin
```

**How to create additional admin:**
```powershell
cd mindease-backend
node create-admin.js
```

---

#### **Test Student Account:**
```
Email: student@test.com
Password: test123
Role: student
```

---

### **Authentication Flow:**

```
┌─────────────────────────────────────────────────────────┐
│                   User Registration                      │
├─────────────────────────────────────────────────────────┤
│  1. User fills form (name, email, password)             │
│  2. Frontend sends POST /api/auth/register              │
│  3. Backend hashes password (bcrypt)                    │
│  4. Saves user to MongoDB (default role: student)       │
│  5. Returns JWT token                                   │
│  6. Frontend stores token in localStorage               │
│  7. Redirects to Dashboard                              │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                      User Login                          │
├─────────────────────────────────────────────────────────┤
│  1. User enters email + password                        │
│  2. Frontend sends POST /api/auth/login                 │
│  3. Backend finds user by email                         │
│  4. Compares password with bcrypt.compare()             │
│  5. If match: Generate JWT token                        │
│  6. Returns token + user data (name, email, role)       │
│  7. Frontend stores token in localStorage               │
│  8. Redirects to Dashboard                              │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                 Protected Route Access                   │
├─────────────────────────────────────────────────────────┤
│  1. User clicks protected page link                     │
│  2. Frontend checks if token exists                     │
│  3. If no token: Redirect to /login                     │
│  4. If token exists: Add to Authorization header        │
│  5. Backend middleware verifies JWT                     │
│  6. If valid: Attach user to req.user, continue         │
│  7. If invalid: Return 401 Unauthorized                 │
│  8. Frontend redirects to /login on 401                 │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                    Role-Based Access                     │
├─────────────────────────────────────────────────────────┤
│  Admin-only routes check: if (req.user.role !== 'admin')│
│  Student routes: Allow both students and admins         │
│  Example:                                               │
│    - /admin/analytics → Admin only                      │
│    - /mood-journal → Students + Admins                  │
└─────────────────────────────────────────────────────────┘
```

---

## 🗺️ How to Access All Pages

### **Step 1: Start Application**

```powershell
# Start backend, AI service, and frontend
# (See "Running the Project" section above)
```

---

### **Step 2: Open Browser**

Navigate to: **http://localhost:3000**

---

### **Step 3: Register/Login**

#### **Option A: Create New Account**
1. Click **"Create Account"** button
2. Fill form:
   - Name: Your Name
   - Email: youremail@example.com
   - Password: yourpassword
3. Click **"Register"**
4. You'll be logged in as **Student** role
5. Redirected to Dashboard

#### **Option B: Login as Admin**
1. Click **"Sign In"** (if on register page)
2. Enter:
   - Email: `admin@mindease.com`
   - Password: `admin123`
3. Click **"Login"**
4. You'll be logged in as **Admin** role
5. Redirected to Dashboard

#### **Option C: Login as Test Student**
1. Enter:
   - Email: `student@test.com`
   - Password: `test123`
2. Click **"Login"**
3. Logged in as Student

---

### **Step 4: Navigate to All Pages**

#### **Pages Accessible from Dashboard:**

**Dashboard URL:** `http://localhost:3000/dashboard`

You'll see cards for:

1. **AI Chat Support** → Click to go to `/ai-chat`
2. **Resource Hub** → Click to go to `/resources`
3. **Mood Journal** (Phase 3) → Click to go to `/mood-journal`
4. **Recommendations** (Phase 3) → Click to go to `/recommendations`
5. **Admin Analytics** (Admin only, Phase 3) → Click to go to `/admin/analytics`
6. **Your Profile** → Click to go to `/profile`

---

#### **Full Page List with Direct URLs:**

**Public Pages (no login required):**
- Login: `http://localhost:3000/login`
- Register: `http://localhost:3000/register`

**Student Pages (login required):**
- Dashboard: `http://localhost:3000/dashboard`
- AI Chat: `http://localhost:3000/ai-chat`
- Resources: `http://localhost:3000/resources`
- Mood Journal: `http://localhost:3000/mood-journal` ⭐ Phase 3
- Recommendations: `http://localhost:3000/recommendations` ⭐ Phase 3
- Counseling: `http://localhost:3000/counseling`
- Book Counselor: `http://localhost:3000/counseling/book/:id`
- My Appointments: `http://localhost:3000/appointments`
- Forum Home: `http://localhost:3000/forum`
- Forum Post Detail: `http://localhost:3000/forum/post/:postId`
- Create Forum Post: `http://localhost:3000/forum/create`
- Journal Entry: `http://localhost:3000/journal`
- Breathing Exercise: `http://localhost:3000/wellness/breathing`
- User Profile: `http://localhost:3000/profile`
- Notifications: `http://localhost:3000/settings/notifications`

**Admin Pages (admin role required):**
- Admin Dashboard: `http://localhost:3000/admin`
- Admin Analytics: `http://localhost:3000/admin/analytics` ⭐ Phase 3

---

### **Step 5: Explore Phase 3 Features**

#### **A. Mood Journal** (`/mood-journal`)

**What you'll see:**
- **Mood Logging Form:**
  - 12 emotion buttons with emojis (😊😢😠😨😲🤢😐😰😔😤😌😴)
  - Intensity slider (1-10)
  - Note textarea (500 char limit)
  - Triggers input (comma-separated)
  
- **Today's Moods:**
  - Banner showing moods logged today
  - Emotion + intensity + time
  
- **Mood History Chart:**
  - Line chart with emotion-colored dots
  - Date range filter (7d/30d/90d)
  
- **7-Day Summary:**
  - Dominant emotion
  - All emotions breakdown
  - AI insights

**How to test:**
1. Select emotion (e.g., 😊 Joy)
2. Set intensity to 8
3. Type note: "Had a great study session!"
4. Add triggers: "study, success, achievement"
5. Click "Log Mood"
6. See it appear in "Today's Moods"
7. Check chart for visualization
8. Read 7-day summary

---

#### **B. AI Recommendations** (`/recommendations`)

**What you'll see:**
- **Info Banner:** "Resources recommended based on your emotions and chat history"
- **Emotion Filters:** 😰 Anxiety | 😢 Sadness | 😤 Stress | 😠 Anger | 😨 Fear | All
- **Resource Grid:** 5-10 personalized resources
- **Each Resource Card:**
  - Relevance score badge (e.g., "85% Match" in green)
  - Category icon (📄 article, 🎥 video, etc.)
  - Title
  - Description (truncated)
  - Emotion tags
  - View count, Helpful count
  - "View Resource" button
  - "Mark as Helpful" button
  - Hover to see "Why recommended" tooltip

**How to test:**
1. First, chat with AI to build history:
   - Go to `/ai-chat`
   - Type: "I'm feeling anxious about exams"
   - Type: "I can't sleep because of stress"
   - Have 3-4 conversations
2. Go to `/recommendations`
3. See personalized suggestions
4. Hover over ℹ️ icon to see recommendation reason
5. Click emotion filter (e.g., "😰 Anxiety")
6. See anxiety-specific resources
7. Click "Mark as Helpful" on one
8. See button change to "✓ Marked Helpful"

---

#### **C. Admin Analytics** (`/admin/analytics` - Admin only)

**What you'll see:**
- **Date Range Selector:** 7 Days | 30 Days | 90 Days | 365 Days
- **Export Data** button
- **Refresh** button
- **8 Visualization Components:**

1. **Emotion Trends** - Line chart
   - Shows joy, sadness, anger, fear, surprise, disgust, neutral over time
   - Color-coded lines
   - Hover for exact counts

2. **Mood Distribution** - Pie chart
   - Percentage breakdown of all emotions
   - Summary table below

3. **User Growth** - Area chart
   - New users per day (blue)
   - Cumulative total (green)

4. **Sentiment Heatmap** - Bar chart
   - 24-hour emotion distribution
   - See which hours have most anxiety, sadness, etc.

5. **Active Users** - Horizontal bar chart
   - Top 10 most engaged users (anonymized)
   - Activity count

6. **Counselling Metrics** - Stat cards
   - Total sessions
   - Completion rate
   - Top 5 counselors

7. **AI Usage Stats** - Grid of stat cards
   - Total chats
   - Total messages
   - Emotion detection rate
   - Performance indicator

8. **Resource Engagement** - Table
   - Most viewed resources
   - Engagement by emotion
   - Helpful counts

**How to test:**
1. Login as admin (`admin@mindease.com` / `admin123`)
2. Go to Dashboard
3. Click "Admin Analytics" card (orange with chart icon)
4. Or directly: `http://localhost:3000/admin/analytics`
5. Wait for all charts to load (~2-3 seconds)
6. Change date range to "7 Days"
7. See charts update
8. Hover over chart elements for tooltips
9. Click "Export Data" to download JSON

---

## 🔄 Complete Flow Walkthrough

### **Flow 1: New Student User Journey**

```
1. REGISTRATION
   └─ Go to http://localhost:3000
   └─ Click "Create Account"
   └─ Fill: Name, Email, Password
   └─ Click "Register"
   └─ ✓ Account created (Student role)
   └─ Redirected to Dashboard

2. EXPLORE DASHBOARD
   └─ See 6 feature cards:
      ├─ AI Chat Support
      ├─ Resource Hub
      ├─ Mood Journal (Phase 3)
      ├─ Recommendations (Phase 3)
      └─ Your Profile
   └─ See Daily Wellness Tips
   └─ See Emergency Resources

3. FIRST CHAT
   └─ Click "AI Chat Support"
   └─ Type: "I'm feeling stressed about exams"
   └─ Wait for AI response (~2 seconds)
   └─ See emotion detected: "stress" (red badge)
   └─ See empathetic response
   └─ Continue conversation
   └─ Chat saved in database

4. BROWSE RESOURCES
   └─ Go to Dashboard → "Resource Hub"
   └─ See 10+ mental health resources
   └─ Filter by emotion: "anxiety"
   └─ See anxiety-specific resources
   └─ Click on resource to view details
   └─ See view count increment

5. LOG MOOD
   └─ Go to Dashboard → "Mood Journal"
   └─ Select: 😰 Anxiety
   └─ Intensity: 7
   └─ Note: "Midterm coming up, feeling overwhelmed"
   └─ Triggers: "exams, deadlines, pressure"
   └─ Click "Log Mood"
   └─ ✓ Mood saved
   └─ See in "Today's Moods"

6. VIEW MOOD HISTORY
   └─ Scroll to "Mood History" chart
   └─ See anxiety dot at intensity 7
   └─ Hover for tooltip
   └─ Check "7-Day Summary"
   └─ See dominant emotion: Anxiety (100%)

7. GET RECOMMENDATIONS
   └─ Go to Dashboard → "Recommendations"
   └─ See personalized resources
   └─ See relevance scores (based on chat + mood)
   └─ Click "😰 Anxiety" filter
   └─ See anxiety-focused resources
   └─ Hover over ℹ️ for recommendation reason
   └─ Click "View Resource"
   └─ Click "Mark as Helpful"
   └─ ✓ Resource marked

8. BOOK COUNSELOR
   └─ Go to Dashboard
   └─ Navigate to "Counseling"
   └─ See list of counselors
   └─ Click "Book Appointment"
   └─ Select date + time
   └─ Add reason: "Need help with anxiety"
   └─ Click "Book"
   └─ ✓ Appointment booked

9. JOIN FORUM
   └─ Navigate to "Forum"
   └─ See trending posts
   └─ Click "Create Post"
   └─ Title: "Tips for managing exam stress?"
   └─ Content: "What works for you?"
   └─ Tags: "stress, exams, tips"
   └─ Click "Post"
   └─ ✓ Post created
   └─ Other users can reply + upvote

10. CHECK APPOINTMENTS
    └─ Navigate to "My Appointments"
    └─ See upcoming appointment
    └─ Status: "pending"
    └─ Can cancel if needed
```

---

### **Flow 2: Admin Management Journey**

```
1. ADMIN LOGIN
   └─ Go to http://localhost:3000/login
   └─ Email: admin@mindease.com
   └─ Password: admin123
   └─ Click "Login"
   └─ ✓ Logged in as Admin
   └─ Redirected to Dashboard

2. DASHBOARD (ADMIN VIEW)
   └─ See all student cards PLUS:
   └─ "Admin Analytics" card (orange, chart icon)
   └─ Click it

3. ADMIN ANALYTICS DASHBOARD
   └─ URL: /admin/analytics
   └─ See 8 visualization components
   └─ Default: Last 30 Days

   A. EMOTION TRENDS
      └─ Line chart with 7 emotions
      └─ See patterns (e.g., anxiety peaks on Mondays)
   
   B. MOOD DISTRIBUTION
      └─ Pie chart: 35% anxiety, 25% sadness, etc.
      └─ Summary table below
   
   C. USER GROWTH
      └─ Area chart: New users increasing
      └─ Cumulative total: 150 users
   
   D. SENTIMENT HEATMAP
      └─ 24-hour breakdown
      └─ See anxiety highest at 9 AM (morning classes)
      └─ Joy highest at 6 PM (after classes)
   
   E. ACTIVE USERS
      └─ Top 10 users by activity
      └─ Anonymized (User ID only)
   
   F. COUNSELLING METRICS
      └─ Total sessions: 45
      └─ Completion rate: 87%
      └─ Top counselors list
   
   G. AI USAGE STATS
      └─ Total chats: 230
      └─ Total messages: 1,580
      └─ Detection rate: 94%
   
   H. RESOURCE ENGAGEMENT
      └─ Most viewed: "Managing Anxiety" (450 views)
      └─ Emotion breakdown per resource

4. CHANGE DATE RANGE
   └─ Click "7 Days"
   └─ All charts update
   └─ See last week's data only

5. EXPORT DATA
   └─ Click "Export Data"
   └─ JSON file downloads: analytics_2025-11-12_14-30-00.json
   └─ Contains all 8 datasets

6. ADMIN DASHBOARD
   └─ Navigate to /admin
   └─ See platform statistics:
      ├─ Total Users: 150
      ├─ Total Chats: 230
      ├─ Total Posts: 45
      └─ Total Appointments: 67
   
7. SEED COUNSELORS
   └─ Click "Seed Counselors" button
   └─ ✓ 5 counselors added
   └─ Students can now book

8. MODERATE FORUM
   └─ View all forum posts
   └─ Delete inappropriate posts
   └─ See user reports

9. VIEW USER CHATS (for crisis detection)
   └─ See all chat conversations
   └─ Identify users needing urgent help
   └─ Flag concerning messages
```

---

### **Flow 3: Mood Tracking Over Time**

```
Day 1: High Anxiety
└─ Login
└─ Go to Mood Journal
└─ Log: 😰 Anxiety, Intensity 8
└─ Note: "Midterm tomorrow, can't focus"
└─ Triggers: "exams, studying, pressure"
└─ ✓ Saved

Day 2: Still Stressed
└─ Log: 😤 Stress, Intensity 7
└─ Note: "Midterm was hard, worried about results"
└─ Triggers: "exams, results, uncertainty"
└─ View chart: See 2 data points

Day 3: Slight Relief
└─ Log: 😌 Contentment, Intensity 5
└─ Note: "Exam is over at least"
└─ Triggers: "relief, waiting"
└─ Chart now shows 3 points

Day 4-7: Mix of emotions
└─ Continue logging daily
└─ Some days: 😊 Joy (good grades)
└─ Some days: 😢 Sadness (missed social events)

Week 2: Review Progress
└─ Go to Mood Journal
└─ Change chart range to "30 Days"
└─ See full emotional journey
└─ Read 7-day summary:
   "Your mood has improved over the last week.
    Anxiety decreased from 8 to 4 on average.
    Trigger analysis: 'exams' appeared 5 times."
└─ Get recommendations based on patterns
└─ See resources for exam anxiety

Result: User gains insight into emotional patterns
```

---

## 📡 API Endpoints Reference

### **Authentication Endpoints:**

```javascript
POST   /api/auth/register          // Register new user
Body: { name, email, password }
Response: { token, user: { id, name, email, role } }

POST   /api/auth/login             // Login user
Body: { email, password }
Response: { token, user: { id, name, email, role } }

GET    /api/auth/me                // Get current user (requires auth)
Headers: { Authorization: "Bearer <token>" }
Response: { id, name, email, role }
```

---

### **Chat Endpoints:**

```javascript
POST   /api/chat                   // Send message to AI
Body: { message, isAnonymous }
Response: { response, emotion, conversation }

GET    /api/chat/history           // Get user's chat history
Response: [{ id, messages, emotion, timestamp }]

GET    /api/chat/:id               // Get specific conversation
Response: { id, messages, emotion, timestamp }
```

---

### **Resource Endpoints:**

```javascript
GET    /api/resources              // Get all resources
Query: ?emotion=anxiety&category=article
Response: [{ id, title, description, category, emotions, views }]

GET    /api/resources/:id          // Get specific resource
Response: { id, title, content, category, emotions, views }

POST   /api/resources/seed         // Seed resources (admin/public)
Response: { message, count }

POST   /api/resources/:id/helpful  // Mark resource as helpful
Response: { success, helpfulCount }
```

---

### **Counselor Endpoints:**

```javascript
GET    /api/counselors             // Get all counselors
Response: [{ id, name, specialization, rating, available }]

GET    /api/counselors/:id         // Get specific counselor
Response: { id, name, specialization, rating, available }

GET    /api/counselors/:id/availability  // Get availability
Response: [{ date, slots: [{ time, available }] }]

POST   /api/counselors/seed        // Seed counselors (admin)
Response: { message, count }
```

---

### **Appointment Endpoints:**

```javascript
POST   /api/appointments           // Book appointment
Body: { counselorId, date, time, reason }
Response: { id, counselorId, date, time, status }

GET    /api/appointments           // Get user's appointments
Response: [{ id, counselor, date, time, status }]

PUT    /api/appointments/:id       // Update appointment status
Body: { status: "confirmed" | "cancelled" | "completed" }
Response: { id, status }
```

---

### **Forum Endpoints:**

```javascript
GET    /api/forum/posts            // Get all posts
Query: ?sortBy=trending&limit=10
Response: [{ id, title, content, author, upvotes, replies }]

POST   /api/forum/posts            // Create post
Body: { title, content, tags }
Response: { id, title, content, author, timestamp }

GET    /api/forum/posts/:id        // Get specific post
Response: { id, title, content, author, upvotes, replies: [...] }

POST   /api/forum/posts/:id/reply  // Reply to post
Body: { content }
Response: { replyId, content, author, timestamp }

POST   /api/forum/posts/:id/upvote // Upvote post
Response: { success, upvotes }
```

---

### **Admin Endpoints:**

```javascript
GET    /api/admin/stats            // Get platform statistics
Response: { totalUsers, totalChats, totalPosts, totalAppointments }

GET    /api/admin/users            // Get all users
Response: [{ id, name, email, role, createdAt }]

GET    /api/admin/emotion-trends   // Get emotion analytics
Response: [{ emotion, count, trend }]

GET    /api/admin/appointment-metrics  // Get appointment stats
Response: { total, pending, confirmed, completed, cancelled }

GET    /api/admin/forum-analytics  // Get forum stats
Response: { totalPosts, totalReplies, topPosts }
```

---

### **Phase 3: Admin Insights Endpoints:**

```javascript
GET    /api/admin-insights/emotion-trends?days=30
Response: [{ date, joy, sadness, anger, fear, ... }]

GET    /api/admin-insights/mood-distribution?days=30
Response: [{ emotion, count, percentage }]

GET    /api/admin-insights/user-growth?days=30
Response: [{ date, newUsers, cumulativeUsers }]

GET    /api/admin-insights/sentiment-heatmap?days=30
Response: [{ hour, emotions: { joy, sadness, ... } }]

GET    /api/admin-insights/active-users?days=30
Response: [{ userId: "anonymized", activityCount }]

GET    /api/admin-insights/counselling-metrics?days=30
Response: { totalSessions, completionRate, topCounselors: [...] }

GET    /api/admin-insights/ai-usage?days=30
Response: { totalChats, totalMessages, detectionRate, performance }

GET    /api/admin-insights/resource-engagement?days=30
Response: [{ resourceId, title, views, helpfulCount, emotions: [...] }]
```

---

### **Phase 3: Mood Tracking Endpoints:**

```javascript
POST   /api/mood/log               // Log mood entry
Body: { emotion, intensity, note, triggers: [] }
Response: { id, emotion, intensity, timestamp, context }

GET    /api/mood/history           // Get mood history
Query: ?days=30
Response: [{ id, emotion, intensity, note, triggers, timestamp }]

GET    /api/mood/summary           // Get 7-day summary
Response: { 
  dominantEmotion, 
  emotions: [{ emotion, count, percentage }],
  insights: "..." 
}

GET    /api/mood/today             // Get today's moods
Response: [{ id, emotion, intensity, timestamp }]

DELETE /api/mood/:id               // Delete mood entry
Response: { success, message }
```

---

### **Phase 3: Recommendation Endpoints:**

```javascript
GET    /api/recommendations         // Get personalized recommendations
Response: [{
  resource: { id, title, category, ... },
  relevanceScore: 0.85,
  reason: "Matches your recent conversations about..."
}]

GET    /api/recommendations/emotion/:emotion
Response: [{
  resource: { id, title, category, ... },
  relevanceScore: 0.90,
  reason: "Recommended for anxiety management"
}]
```

---

### **AI Service Endpoints:**

```javascript
POST   http://localhost:8000/detect-emotion
Body: { text: "I'm feeling stressed" }
Response: { emotion: "stress", confidence: 0.92 }

POST   http://localhost:8000/recommend/
Body: { user_chats: ["I'm anxious", ...], resources: [...], top_k: 5 }
Response: [{ resource: {...}, score: 0.85 }]

POST   http://localhost:8000/recommend/emotion
Body: { emotion: "anxiety", resources: [...], top_k: 5 }
Response: [{ resource: {...}, score: 0.90 }]

GET    http://localhost:8000/health
Response: { status: "healthy" }
```

---

## 🗄️ Database Schema

### **Collections in MongoDB:**

#### **1. users**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['student', 'admin'], default: 'student'),
  createdAt: Date,
  updatedAt: Date
}
```

---

#### **2. chats**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', null for anonymous),
  isAnonymous: Boolean,
  messages: [{
    role: String (enum: ['user', 'assistant']),
    content: String,
    timestamp: Date
  }],
  detectedEmotion: String,
  timestamp: Date
}
```

---

#### **3. resources**
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  content: String,
  category: String (enum: ['article', 'video', 'podcast', 'exercise', 'guide']),
  emotions: [String],
  tags: [String],
  views: Number (default: 0),
  helpfulCount: Number (default: 0),
  helpfulBy: [ObjectId] (ref: 'User'),
  createdAt: Date
}
```

---

#### **4. counselors**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  specialization: [String],
  bio: String,
  rating: Number (default: 5),
  availability: [{
    date: String (YYYY-MM-DD),
    slots: [{
      time: String (HH:mm),
      available: Boolean
    }]
  }],
  createdAt: Date
}
```

---

#### **5. appointments**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User'),
  counselorId: ObjectId (ref: 'Counselor'),
  date: String (YYYY-MM-DD),
  time: String (HH:mm),
  reason: String,
  status: String (enum: ['pending', 'confirmed', 'completed', 'cancelled']),
  createdAt: Date,
  updatedAt: Date
}
```

---

#### **6. forumposts**
```javascript
{
  _id: ObjectId,
  title: String,
  content: String,
  author: ObjectId (ref: 'User'),
  tags: [String],
  upvotes: Number (default: 0),
  upvotedBy: [ObjectId] (ref: 'User'),
  replies: [{
    author: ObjectId (ref: 'User'),
    content: String,
    timestamp: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

---

#### **7. moodentries** (Phase 3)
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User'),
  emotion: String (enum: [
    'joy', 'sadness', 'anger', 'fear', 'surprise', 'disgust', 'neutral',
    'anxiety', 'depression', 'frustration', 'contentment', 'fatigue'
  ]),
  intensity: Number (1-10),
  note: String,
  triggers: [String],
  context: String (enum: ['morning', 'afternoon', 'evening', 'night']),
  timestamp: Date
}
```

---

## 🛠️ Development Guide

### **Adding a New Page:**

**1. Create Page Component:**
```javascript
// mindease-frontend/src/pages/NewPage.jsx
import React from 'react';

const NewPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold">New Page</h1>
      <p>Your content here...</p>
    </div>
  );
};

export default NewPage;
```

**2. Add Route:**
```javascript
// mindease-frontend/src/App.jsx
import NewPage from './pages/NewPage';

// Inside <Routes>
<Route
  path="/new-page"
  element={
    <ProtectedRoute>
      <NewPage />
    </ProtectedRoute>
  }
/>
```

**3. Add Navigation Link:**
```javascript
// mindease-frontend/src/pages/Dashboard.jsx
<div
  onClick={() => navigate('/new-page')}
  className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
>
  <h3>New Feature</h3>
  <p>Description...</p>
</div>
```

---

### **Adding a New API Endpoint:**

**1. Create Controller:**
```javascript
// mindease-backend/src/controllers/newController.js
export const getNewData = async (req, res) => {
  try {
    const data = await Model.find();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

**2. Create Route:**
```javascript
// mindease-backend/src/routes/newRoutes.js
import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { getNewData } from '../controllers/newController.js';

const router = express.Router();

router.get('/data', authenticate, getNewData);

export default router;
```

**3. Register Route in Server:**
```javascript
// mindease-backend/src/server.js
import newRoutes from './routes/newRoutes.js';

app.use('/api/new', newRoutes);
```

**4. Call from Frontend:**
```javascript
// mindease-frontend/src/pages/NewPage.jsx
import axios from 'axios';

const fetchData = async () => {
  const token = localStorage.getItem('token');
  const response = await axios.get('http://localhost:5000/api/new/data', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log(response.data);
};
```

---

### **Adding a New Database Model:**

```javascript
// mindease-backend/src/models/NewModel.js
import mongoose from 'mongoose';

const newSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  field1: {
    type: String,
    required: true
  },
  field2: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true  // Adds createdAt and updatedAt
});

export default mongoose.model('NewModel', newSchema);
```

---

## 🧪 Testing

### **Test Backend API:**

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:5000/api/health"

# Register user
$body = @{
  name = "Test User"
  email = "test@example.com"
  password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
$token = $response.token

# Get user data (authenticated)
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" -Headers $headers
```

---

### **Run Phase 2 Tests:**

```powershell
cd mindease-backend
node test-phase2.js
```

**Expected:** 23/24 tests passing (96%)

---

### **Test AI Service:**

```powershell
# Emotion detection
$body = @{ text = "I'm feeling anxious about exams" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/detect-emotion" -Method Post -Body $body -ContentType "application/json"

# Should return: { emotion: "anxiety", confidence: 0.XX }
```

---

## 🚀 Deployment

See **DEPLOYMENT.md** for comprehensive guides.

### **Quick Deploy to Render (FREE):**

**1. Push to GitHub:**
```powershell
git add .
git commit -m "Ready for deployment"
git push origin main
```

**2. Deploy Backend:**
- Go to https://render.com
- New Web Service
- Connect GitHub repo
- Build command: `cd mindease-backend && npm install`
- Start command: `npm start`
- Add environment variables (MONGO_URI, JWT_SECRET, etc.)

**3. Deploy AI Service:**
- New Web Service
- Build command: `cd mindease-ai && pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port 8000`

**4. Deploy Frontend:**
- New Static Site
- Build command: `cd mindease-frontend && npm install && npm run build`
- Publish directory: `mindease-frontend/dist`

---

## 🐛 Troubleshooting

### **Problem: Backend can't connect to MongoDB**

**Solution:**
```powershell
# Check .env file
cd mindease-backend
cat .env

# Verify MONGO_URI is correct
# Test connection
mongosh "your_connection_string"
```

---

### **Problem: Frontend shows "Network Error"**

**Solution:**
```powershell
# Check if backend is running
Invoke-RestMethod -Uri "http://localhost:5000/api/health"

# Check .env in frontend
cd mindease-frontend
cat .env
# Should have: VITE_API_URL=http://localhost:5000/api

# Restart frontend
npm run dev
```

---

### **Problem: AI service is slow**

**Solution:**
- First request takes ~30 seconds (model loading)
- Subsequent requests are fast (<1 second)
- This is normal behavior
- Models are cached after first load

---

### **Problem: Port already in use**

**Solution:**
```powershell
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /PID <PID> /F

# Or change port in .env
```

---

### **Problem: Admin can't access /admin/analytics**

**Solution:**
```javascript
// Check user role
localStorage.getItem('token')
// Decode JWT token to verify role is 'admin'

// If role is 'student', login with admin account:
// Email: admin@mindease.com
// Password: admin123
```

---

## 📞 Need More Help?

### **Documentation Files:**
- **QUICK_START.md** - 5-minute setup
- **PHASE3_COMPLETE.md** - Phase 3 overview
- **PHASE3_TESTING_GUIDE.md** - 100+ test cases
- **DEPLOYMENT.md** - Production deployment
- **This file (PROJECT_GUIDE.md)** - Complete guide

### **Contact:**
- Check GitHub issues: https://github.com/Shu0706/Acode/issues
- Review code comments in source files
- Test with PowerShell commands above

---

## 🎉 Summary

**You now have:**
- ✅ Complete understanding of project structure
- ✅ Knowledge of all user roles and authentication
- ✅ Step-by-step guide to access every page
- ✅ Complete API reference
- ✅ Database schema reference
- ✅ Development workflow
- ✅ Testing procedures
- ✅ Deployment options
- ✅ Troubleshooting solutions

**Start exploring MindEase and building amazing mental health features! 💙**

---

*Generated: November 12, 2025*  
*MindEase - AI-Powered Mental Health Platform*  
*Complete Project Guide*
