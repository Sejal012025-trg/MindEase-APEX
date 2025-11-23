# MindEase Frontend

React frontend for MindEase mental health support system.

## Features

- 🔐 User Authentication (Login/Register)
- 💬 AI Chat Interface
- 📚 Resource Hub with Filtering
- 🎨 Modern UI with Tailwind CSS
- 🔒 Anonymous Mode
- 📱 Responsive Design

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your API URL:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start development server:
```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Pages

- `/login` - User login
- `/register` - User registration
- `/chat` - AI chat interface
- `/resources` - Mental health resources
- `/dashboard` - User dashboard

## Tech Stack

- React 18
- React Router v6
- Tailwind CSS
- Axios for API calls
- Vite for bundling
- React Icons

## Environment Variables

See `.env.example` for all required environment variables.
