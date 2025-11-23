# MindEase Backend

Node.js + Express backend for MindEase mental health support system.

## Features

- 🔐 JWT Authentication
- 💬 AI Chat Integration
- 📚 Mental Health Resources API
- 🗄️ MongoDB Database
- 🔒 Security with Helmet & CORS
- 🎭 Anonymous Mode Support

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB URI and JWT secret:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
AI_SERVICE_URL=http://localhost:8000
```

4. Seed resources (optional):
```bash
# Start server first, then:
curl -X POST http://localhost:5000/api/resources/seed
```

5. Start development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Chat
- `POST /api/chat` - Send message and get AI response
- `GET /api/chat/history/:sessionId` - Get chat history
- `GET /api/chat/sessions` - Get all user sessions (protected)

### Resources
- `GET /api/resources` - Get all resources (query: emotion, category, limit)
- `GET /api/resources/:id` - Get single resource
- `POST /api/resources/seed` - Seed resources from JSON

## Environment Variables

See `.env.example` for all required environment variables.

## Tech Stack

- Express.js
- MongoDB + Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Axios for AI service communication
- Helmet for security
- CORS enabled

## Database Models

- **User**: name, email, password, isAnonymous
- **Chat**: userId, sessionId, messages[], isAnonymous
- **Resource**: title, description, category, emotionTag[]
