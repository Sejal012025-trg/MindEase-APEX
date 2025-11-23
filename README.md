# MindEase - AI-Powered Digital Mental Health & Psychological Support System

> 🎉 **Status**: Phase 1 MVP - 100% COMPLETE | Production Ready ✅

A comprehensive mental health support platform for students, featuring AI-powered emotion detection, empathetic chat support, and curated mental health resources.

## 📖 Quick Navigation

**🚀 Get Started**: [QUICK_START.md](QUICK_START.md) - Running in 5 minutes!  
**📚 All Docs**: [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md) - Complete catalog  
**🎉 Welcome**: [WELCOME.md](WELCOME.md) - Project overview with quick links

## 🎯 Project Overview

**MindEase** is a hackathon project (Phase 1 - Core MVP) that combines artificial intelligence with mental health support to provide students with accessible, private, and empathetic psychological assistance.

### Key Features

- 🤖 **AI-Powered Chat Support** - Emotion detection using BERT GoEmotions model
- 🔐 **Secure Authentication** - JWT-based auth with anonymous mode option
- 📚 **Resource Hub** - Curated mental health articles, exercises, and wellness tips
- 💬 **Empathetic Responses** - Context-aware AI responses based on detected emotions
- 🔒 **Privacy-First** - Anonymous mode and encrypted data storage
- 📱 **Modern UI** - Beautiful, responsive design with Tailwind CSS

## 🏗️ Architecture

```
mindease/
├── mindease-frontend/     # React + Tailwind CSS + Vite
├── mindease-backend/      # Node.js + Express + MongoDB
└── mindease-ai/          # FastAPI + BERT GoEmotions
```

### Tech Stack

**Frontend:**
- React 18
- Tailwind CSS
- Axios
- React Router v6
- Vite

**Backend:**
- Node.js + Express
- MongoDB Atlas + Mongoose
- JWT Authentication
- bcryptjs for password hashing
- Helmet + CORS for security

**AI Microservice:**
- Python + FastAPI
- Transformers (HuggingFace)
- BERT GoEmotions model
- PyTorch

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- Python (v3.8 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd mindease
```

### 2. Set Up AI Microservice

```bash
cd mindease-ai

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the service
python main.py
```

The AI service will run on `http://localhost:8000`

### 3. Set Up Backend

```bash
cd mindease-backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your MongoDB URI and JWT secret
# MONGO_URI=your_mongodb_connection_string
# JWT_SECRET=your_secret_key

# Run the server
npm run dev
```

The backend will run on `http://localhost:5000`

### 4. Set Up Frontend

```bash
cd mindease-frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env if needed
# VITE_API_URL=http://localhost:5000/api

# Run the development server
npm run dev
```

The frontend will run on `http://localhost:3000`

### 5. Seed Resources (Optional)

Once all services are running, seed the database with mental health resources:

```bash
curl -X POST http://localhost:5000/api/resources/seed
```

## 📖 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Chat Endpoints

- `POST /api/chat` - Send message and get AI response
- `GET /api/chat/history/:sessionId` - Get chat history
- `GET /api/chat/sessions` - Get all user sessions (protected)

### Resource Endpoints

- `GET /api/resources` - Get all resources (query: emotion, category, limit)
- `GET /api/resources/:id` - Get single resource
- `POST /api/resources/seed` - Seed resources from JSON

### AI Service Endpoints

- `POST /emotion/` - Detect emotion from text
- `GET /health` - Health check

## 🎨 Features in Detail

### 1. User Authentication
- Secure registration and login with email/password
- JWT token-based authentication
- Password hashing with bcryptjs
- Anonymous mode for privacy

### 2. AI Chat Support
- Real-time emotion detection using BERT GoEmotions
- Empathetic AI responses based on detected emotions
- Chat history storage (optional based on user preference)
- Session-based conversations

### 3. Resource Hub
- Filter by emotion, category, or search
- 20+ curated mental health resources
- Articles, exercises, meditation guides, and breathing techniques
- Read time estimates and external links

### 4. Security & Privacy
- JWT authentication
- Password encryption
- CORS and Helmet protection
- Anonymous mode (no data storage)
- Secure environment variables

## 🗄️ Database Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  isAnonymous: Boolean,
  createdAt: Date
}
```

### Chat
```javascript
{
  userId: ObjectId (ref: User),
  sessionId: String,
  isAnonymous: Boolean,
  messages: [{
    sender: String (user/bot),
    text: String,
    emotion: String,
    confidence: Number,
    timestamp: Date
  }],
  lastMessageAt: Date
}
```

### Resource
```javascript
{
  title: String,
  description: String,
  content: String,
  link: String,
  category: String,
  emotionTag: [String],
  imageUrl: String,
  readTime: Number,
  views: Number
}
```

## 🧪 Testing

### Test AI Service
```bash
curl -X POST "http://localhost:8000/emotion/" \
  -H "Content-Type: application/json" \
  -d '{"message": "I feel so anxious about my exams"}'
```

### Test Backend Auth
```bash
# Register
curl -X POST "http://localhost:5000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User", "email": "test@example.com", "password": "password123"}'

# Login
curl -X POST "http://localhost:5000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

## 📦 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/mindease
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
AI_SERVICE_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

### AI Service (.env)
```env
HOST=0.0.0.0
PORT=8000
MODEL_NAME=bhadresh-savani/bert-base-go-emotion
LOG_LEVEL=INFO
```

## 🚧 Roadmap (Future Phases)

- [ ] Professional therapist matching
- [ ] Mood tracking and analytics
- [ ] Group support sessions
- [ ] Crisis intervention system
- [ ] Mobile app (React Native)
- [ ] Integration with campus counseling services
- [ ] Multi-language support
- [ ] Voice chat support

## 🤝 Contributing

This is a hackathon project. Feel free to fork and improve!

## 📄 License

MIT License

## 🆘 Support

For issues or questions:
- Open an issue on GitHub
- Email: support@mindease.com (placeholder)

## ⚠️ Disclaimer

**MindEase is not a substitute for professional mental health care.** If you're experiencing a mental health crisis, please contact:

- **National Suicide Prevention Lifeline:** 988
- **Crisis Text Line:** Text HOME to 741741
- **Emergency Services:** 911

---

**Built with ❤️ for mental health awareness**

*Phase 1 MVP - Hackathon Edition*
