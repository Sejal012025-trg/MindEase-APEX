# 🏗️ MindEase Architecture Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                          MindEase Platform                           │
│              AI-Powered Mental Health Support System                 │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                 │
│                     (mindease-frontend)                              │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   Login.jsx  │  │Register.jsx  │  │Dashboard.jsx │             │
│  │   🔐         │  │   📝         │  │   📊         │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
│                                                                      │
│  ┌──────────────┐  ┌──────────────────────────────────────┐       │
│  │  Chat.jsx    │  │     Resources.jsx                    │       │
│  │  💬          │  │     📚                               │       │
│  │              │  │                                       │       │
│  │ - Messages   │  │ - Filter by emotion                  │       │
│  │ - Emotions   │  │ - Filter by category                 │       │
│  │ - History    │  │ - 20 curated resources               │       │
│  └──────────────┘  └──────────────────────────────────────┘       │
│                                                                      │
│  ┌────────────────────────────────────────────────────────┐        │
│  │            AuthContext (Global State)                   │        │
│  │  - user, token, isAnonymous                            │        │
│  │  - register(), login(), logout()                       │        │
│  └────────────────────────────────────────────────────────┘        │
│                                                                      │
│  ┌────────────────────────────────────────────────────────┐        │
│  │         Service Layer (Axios)                          │        │
│  │  authService | chatService | resourceService           │        │
│  └────────────────────────────────────────────────────────┘        │
└──────────────────────┬───────────────────────────────────────────┘
                       │ HTTP/HTTPS (REST API)
                       │ JWT Token in Authorization Header
                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        API GATEWAY LAYER                             │
│                     (mindease-backend)                               │
├─────────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐        │
│  │                Express.js Server                        │        │
│  │  Port: 5000 | Middleware: CORS, Helmet, Morgan        │        │
│  └────────────────────────────────────────────────────────┘        │
│                                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │   /api/auth  │  │  /api/chat   │  │/api/resources│            │
│  │   🔑         │  │   💬         │  │    📚        │            │
│  │              │  │              │  │              │            │
│  │ • register   │  │ • send msg   │  │ • get all    │            │
│  │ • login      │  │ • history    │  │ • filter     │            │
│  │ • getMe      │  │ • sessions   │  │ • seed       │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│         │                  │                  │                     │
│         ▼                  ▼                  ▼                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │authController│  │chatController│  │resourceController│         │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│         │                  │                  │                     │
│         │                  │──────────────────┤                     │
│         │                  │ axios.post()     │                     │
│         │                  ▼                  │                     │
│         │          ┌──────────────┐           │                     │
│         │          │ AI Service   │           │                     │
│         │          │ Integration  │           │                     │
│         │          └──────────────┘           │                     │
│         │                  │                  │                     │
│         ▼                  ▼                  ▼                     │
│  ┌──────────────────────────────────────────────────┐             │
│  │            Mongoose ODM Layer                     │             │
│  │  User.js | Chat.js | Resource.js                 │             │
│  └──────────────────────────────────────────────────┘             │
└──────────────────────┬──────────────┬──────────────────────────────┘
                       │              │
                       │              │ HTTP (REST)
                       │              ▼
                       │   ┌─────────────────────────────────┐
                       │   │     AI MICROSERVICE             │
                       │   │     (mindease-ai)               │
                       │   ├─────────────────────────────────┤
                       │   │  ┌─────────────────────────┐   │
                       │   │  │   FastAPI Application   │   │
                       │   │  │   Port: 8000           │   │
                       │   │  └─────────────────────────┘   │
                       │   │                                  │
                       │   │  ┌─────────────────────────┐   │
                       │   │  │   POST /emotion/        │   │
                       │   │  │   - message → emotion   │   │
                       │   │  │   - confidence score    │   │
                       │   │  └─────────────────────────┘   │
                       │   │                                  │
                       │   │  ┌─────────────────────────┐   │
                       │   │  │  BERT GoEmotions Model  │   │
                       │   │  │  bhadresh-savani/...    │   │
                       │   │  │  28 emotion labels      │   │
                       │   │  └─────────────────────────┘   │
                       │   │                                  │
                       │   │  ┌─────────────────────────┐   │
                       │   │  │  Transformers Pipeline   │   │
                       │   │  │  - Tokenization         │   │
                       │   │  │  - Inference            │   │
                       │   │  │  - Classification       │   │
                       │   │  └─────────────────────────┘   │
                       │   └─────────────────────────────────┘
                       │
                       │ MongoDB Connection
                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        DATABASE LAYER                                │
│                      (MongoDB Atlas)                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   users      │  │    chats     │  │  resources   │             │
│  │   👤         │  │    💬        │  │    📚        │             │
│  │              │  │              │  │              │             │
│  │ • _id        │  │ • _id        │  │ • _id        │             │
│  │ • name       │  │ • userId     │  │ • title      │             │
│  │ • email      │  │ • sessionId  │  │ • category   │             │
│  │ • password   │  │ • messages[] │  │ • emotionTag │             │
│  │ • isAnonymous│  │ • isAnonymous│  │ • content    │             │
│  │              │  │              │  │ • link       │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
│                                                                      │
│  Indexes:                                                            │
│  • users: email (unique)                                            │
│  • chats: sessionId, userId                                         │
│  • resources: category, emotionTag (compound)                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. User Registration Flow
```
┌─────────┐
│  User   │
└────┬────┘
     │ 1. Fill registration form
     │    (name, email, password)
     ▼
┌──────────────────┐
│ Register.jsx     │
│ Validates input  │
└────┬─────────────┘
     │ 2. POST /api/auth/register
     │    { name, email, password }
     ▼
┌──────────────────┐
│ authController   │
│ • Hash password  │
│ • Create user    │
│ • Generate JWT   │
└────┬─────────────┘
     │ 3. Save to MongoDB
     ▼
┌──────────────────┐
│ User Model       │
│ users collection │
└────┬─────────────┘
     │ 4. Return { user, token }
     ▼
┌──────────────────┐
│ AuthContext      │
│ Store token      │
│ Update state     │
└────┬─────────────┘
     │ 5. Redirect to /dashboard
     ▼
┌──────────────────┐
│ Dashboard.jsx    │
│ Welcome user!    │
└──────────────────┘
```

### 2. Chat Message Flow (with AI)
```
┌─────────┐
│  User   │
└────┬────┘
     │ 1. Type message
     │    "I feel anxious"
     ▼
┌──────────────────┐
│ Chat.jsx         │
│ Display typing   │
└────┬─────────────┘
     │ 2. POST /api/chat
     │    { message, sessionId? }
     │    Authorization: Bearer <token>
     ▼
┌──────────────────┐
│ chatController   │
└────┬─────────────┘
     │ 3. POST to AI Service
     │    http://localhost:8000/emotion/
     │    { message: "I feel anxious" }
     ▼
┌──────────────────┐
│ AI Service       │
│ main.py          │
└────┬─────────────┘
     │ 4. BERT Processing
     │    • Tokenize
     │    • Inference
     │    • Classify
     ▼
┌──────────────────┐
│ BERT GoEmotions  │
│ Model            │
└────┬─────────────┘
     │ 5. Return emotion
     │    { emotion: "anxiety",
     │      confidence: 0.89,
     │      all_emotions: [...] }
     ▼
┌──────────────────┐
│ chatController   │
│ Generate response│
│ based on emotion │
└────┬─────────────┘
     │ 6. Save to Chat collection
     │    • User message + emotion
     │    • Bot response
     ▼
┌──────────────────┐
│ MongoDB          │
│ chats collection │
└────┬─────────────┘
     │ 7. Return response
     │    { userMessage: {...},
     │      botResponse: {...},
     │      sessionId }
     ▼
┌──────────────────┐
│ Chat.jsx         │
│ • Display emotion│
│ • Show response  │
│ • Auto-scroll    │
└──────────────────┘
```

### 3. Resource Filtering Flow
```
┌─────────┐
│  User   │
└────┬────┘
     │ 1. Select filters
     │    emotion: "anxiety"
     │    category: "breathing"
     ▼
┌──────────────────┐
│ Resources.jsx    │
│ Update state     │
└────┬─────────────┘
     │ 2. GET /api/resources?emotion=anxiety&category=breathing
     ▼
┌──────────────────┐
│resourceController│
└────┬─────────────┘
     │ 3. Query MongoDB
     │    Resource.find({
     │      emotionTag: { $in: ["anxiety"] },
     │      category: "breathing"
     │    })
     ▼
┌──────────────────┐
│ MongoDB          │
│ resources        │
│ (indexed query)  │
└────┬─────────────┘
     │ 4. Return filtered resources
     │    [{ title, description, ... }]
     ▼
┌──────────────────┐
│ Resources.jsx    │
│ • Display cards  │
│ • Show count     │
│ • Grid layout    │
└──────────────────┘
```

---

## Authentication Flow

```
┌────────────────────────────────────────────────────┐
│               JWT Authentication Flow               │
└────────────────────────────────────────────────────┘

1. Login
   User → Login.jsx → POST /api/auth/login
   ↓
   Backend validates credentials
   ↓
   Generate JWT token (expires in 7 days)
   ↓
   Return { token, user }
   ↓
   Frontend stores token in localStorage
   ↓
   AuthContext updates state

2. Protected Request
   User action → Component → Service (e.g., chatService)
   ↓
   Axios interceptor injects token:
   headers: { Authorization: `Bearer ${token}` }
   ↓
   Backend receives request
   ↓
   auth.js middleware extracts token
   ↓
   Verify token with JWT_SECRET
   ↓
   If valid: attach user to req.user, continue
   If invalid: return 401 Unauthorized
   ↓
   Axios interceptor catches 401
   ↓
   Clear token, redirect to /login

3. Logout
   User clicks logout → AuthContext.logout()
   ↓
   Clear localStorage
   ↓
   Clear state
   ↓
   Redirect to /login
```

---

## Emotion Detection Pipeline

```
┌────────────────────────────────────────────────────┐
│          BERT GoEmotions Pipeline                  │
└────────────────────────────────────────────────────┘

Input: "I feel anxious about my exams"
  ↓
┌────────────────────────────────────┐
│ 1. Tokenization                    │
│    Convert text to token IDs       │
│    [101, 1045, 2514, 10048, ...]   │
└────────────────────────────────────┘
  ↓
┌────────────────────────────────────┐
│ 2. BERT Model Inference            │
│    Forward pass through 12 layers  │
│    Attention mechanism             │
└────────────────────────────────────┘
  ↓
┌────────────────────────────────────┐
│ 3. Classification Head             │
│    28 emotion probabilities        │
│    [0.01, 0.89, 0.02, ...]        │
└────────────────────────────────────┘
  ↓
┌────────────────────────────────────┐
│ 4. Softmax & Ranking               │
│    anxiety: 0.89                   │
│    fear: 0.07                      │
│    nervousness: 0.03               │
│    ...                             │
└────────────────────────────────────┘
  ↓
Output: {
  emotion: "anxiety",
  confidence: 0.89,
  all_emotions: [
    { emotion: "anxiety", confidence: 0.89 },
    { emotion: "fear", confidence: 0.07 },
    ...
  ]
}
```

---

## Component Hierarchy

```
┌─────────────────────────────────────────────┐
│                App.jsx                      │
│  ┌────────────────────────────────────┐    │
│  │        AuthProvider                │    │
│  │  ┌──────────────────────────────┐  │    │
│  │  │       BrowserRouter          │  │    │
│  │  │  ┌────────────────────────┐  │  │    │
│  │  │  │       Routes           │  │  │    │
│  │  │  │                        │  │  │    │
│  │  │  │  / → Login             │  │  │    │
│  │  │  │  /register → Register  │  │  │    │
│  │  │  │                        │  │  │    │
│  │  │  │  Protected Routes:     │  │  │    │
│  │  │  │  /dashboard → Dashboard│  │  │    │
│  │  │  │  /chat → Chat          │  │  │    │
│  │  │  │  /resources → Resources│  │  │    │
│  │  │  │                        │  │  │    │
│  │  │  └────────────────────────┘  │  │    │
│  │  └──────────────────────────────┘  │    │
│  └────────────────────────────────────┘    │
└─────────────────────────────────────────────┘

Each Page Component:
├── Uses AuthContext (useAuth hook)
├── Calls API services (authService, chatService, resourceService)
├── Manages local state (useState)
├── Handles side effects (useEffect)
└── Renders UI with Tailwind CSS
```

---

## Database Schema Relationships

```
┌─────────────────────────────────────────────┐
│           users collection                  │
│  _id: ObjectId                              │
│  name: String                               │
│  email: String (unique, indexed)            │
│  password: String (hashed)                  │
│  isAnonymous: Boolean                       │
│  createdAt: Date                            │
└──────────────┬──────────────────────────────┘
               │
               │ Referenced by (userId)
               ▼
┌─────────────────────────────────────────────┐
│           chats collection                  │
│  _id: ObjectId                              │
│  userId: ObjectId (ref: 'User', indexed)    │
│  sessionId: String (indexed)                │
│  messages: [                                │
│    {                                        │
│      sender: String (user/bot)             │
│      text: String                          │
│      emotion: String                       │
│      confidence: Number                    │
│      timestamp: Date                       │
│    }                                        │
│  ]                                          │
│  isAnonymous: Boolean                       │
│  lastMessageAt: Date                        │
│  createdAt: Date                            │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│         resources collection                │
│  _id: ObjectId                              │
│  title: String                              │
│  description: String                        │
│  content: String                            │
│  category: String (enum, indexed)           │
│  emotionTag: [String] (indexed)             │
│  link: String                               │
│  imageUrl: String                           │
│  readTime: String                           │
│  views: Number                              │
│  createdAt: Date                            │
│                                             │
│  Compound Index: (category, emotionTag)     │
└─────────────────────────────────────────────┘
```

---

## Technology Stack Visual

```
┌────────────────────────────────────────────────────────┐
│                    FRONTEND                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │  React   │ │   Vite   │ │ Tailwind │ │  Axios  │ │
│  │  18.2.0  │ │  5.0.11  │ │  3.4.1   │ │ 1.6.5   │ │
│  └──────────┘ └──────────┘ └──────────┘ └─────────┘ │
│  ┌──────────┐ ┌──────────┐                            │
│  │  Router  │ │  Icons   │                            │
│  │  6.21.1  │ │  5.0.1   │                            │
│  └──────────┘ └──────────┘                            │
└────────────────────────────────────────────────────────┘
                         │
                         │ REST API (JSON)
                         ▼
┌────────────────────────────────────────────────────────┐
│                     BACKEND                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │ Node.js  │ │ Express  │ │ Mongoose │ │   JWT   │ │
│  │  18.x    │ │  4.18.2  │ │  8.0.3   │ │  9.0.2  │ │
│  └──────────┘ └──────────┘ └──────────┘ └─────────┘ │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐              │
│  │  bcrypt  │ │  Helmet  │ │   CORS   │              │
│  │  2.4.3   │ │  7.1.0   │ │  2.8.5   │              │
│  └──────────┘ └──────────┘ └──────────┘              │
└────────────────────────────────────────────────────────┘
                         │                  │
                         │                  │
            ┌────────────┴──────┐          │
            │                   │          │
            ▼                   ▼          ▼
┌──────────────────────┐  ┌────────────────────────────┐
│    AI SERVICE        │  │       DATABASE             │
│  ┌────────────────┐  │  │  ┌──────────────────────┐ │
│  │ Python 3.10+   │  │  │  │   MongoDB Atlas      │ │
│  │ FastAPI 0.109  │  │  │  │   Cloud Database     │ │
│  │ Uvicorn 0.27   │  │  │  │   512MB Free Tier    │ │
│  └────────────────┘  │  │  └──────────────────────┘ │
│  ┌────────────────┐  │  │  ┌──────────────────────┐ │
│  │ Transformers   │  │  │  │   Collections:       │ │
│  │ 4.36.2         │  │  │  │   - users            │ │
│  │ PyTorch 2.1.2  │  │  │  │   - chats            │ │
│  └────────────────┘  │  │  │   - resources        │ │
│  ┌────────────────┐  │  │  └──────────────────────┘ │
│  │ BERT GoEmotions│  │  │                            │
│  │ 28 emotions    │  │  │                            │
│  └────────────────┘  │  │                            │
└──────────────────────┘  └────────────────────────────┘
```

---

## Deployment Architecture

```
┌────────────────────────────────────────────────────────┐
│                    PRODUCTION                          │
└────────────────────────────────────────────────────────┘

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   Vercel     │       │   Railway    │       │   Railway    │
│              │       │              │       │              │
│  Frontend    │◄─────►│  Backend     │◄─────►│  AI Service  │
│  React App   │ HTTPS │  Node.js API │  HTTP │  Python API  │
│              │       │              │       │              │
│ Port: 443    │       │ Port: 5000   │       │ Port: 8000   │
└──────────────┘       └──────┬───────┘       └──────────────┘
                              │
                              │ MongoDB Connection
                              ▼
                       ┌──────────────┐
                       │ MongoDB Atlas│
                       │              │
                       │  Database    │
                       │  Managed     │
                       │              │
                       └──────────────┘

Environment Variables:
• Frontend: VITE_API_URL
• Backend: MONGO_URI, JWT_SECRET, AI_SERVICE_URL
• AI: MODEL_NAME, HOST, PORT

Security:
• HTTPS everywhere
• JWT tokens
• CORS whitelist
• Helmet headers
• Rate limiting
```

---

**Use these diagrams to understand the MindEase architecture!**
