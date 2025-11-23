/**
 * Main App Component
 * Sets up routing and context providers
 */

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Original Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Chat from './pages/Chat';
import Resources from './pages/Resources';
import Dashboard from './pages/Dashboard';

// Phase 2 Pages - Enhanced Features
import EnhancedAIChat from './pages/Chat/EnhancedAIChat';
import CounselorList from './pages/Counseling/CounselorList';
import BookingForm from './pages/Counseling/BookingForm';
import ForumHome from './pages/Forum/ForumHome';
import PostDetail from './pages/Forum/PostDetail';
import CreatePost from './pages/Forum/CreatePost';
import MyAppointments from './pages/Appointments/MyAppointments';

// Phase 2 Pages - Additional Features
import BreathingExercise from './pages/Wellness/BreathingExercise';
import JournalEntry from './pages/Journal/JournalEntry';
import AdminDashboard from './pages/Admin/AdminDashboard';
import UserProfile from './pages/Profile/UserProfile';

// Phase 3 Pages - Analytics, Mood Tracking, AI Recommendations
import RecommendationsPage from './pages/RecommendationsPage';

// Components
import NotificationManager from './components/NotificationManager';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Routes Component
const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Main App Entry Points */}
      <Route path="/app" element={<Chat />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/resources" element={<Resources />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Phase 2 - Enhanced Features */}
      <Route
        path="/ai-chat"
        element={
          <ProtectedRoute>
            <EnhancedAIChat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/counseling"
        element={
          <ProtectedRoute>
            <CounselorList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/counseling/book/:id"
        element={
          <ProtectedRoute>
            <BookingForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/forum"
        element={
          <ProtectedRoute>
            <ForumHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/forum/post/:postId"
        element={
          <ProtectedRoute>
            <PostDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/forum/create"
        element={
          <ProtectedRoute>
            <CreatePost />
          </ProtectedRoute>
        }
      />
      <Route
        path="/appointments"
        element={
          <ProtectedRoute>
            <MyAppointments />
          </ProtectedRoute>
        }
      />

      {/* Phase 2 - Additional Features */}
      <Route
        path="/journal"
        element={
          <ProtectedRoute>
            <JournalEntry />
          </ProtectedRoute>
        }
      />
      <Route
        path="/wellness/breathing"
        element={
          <ProtectedRoute>
            <BreathingExercise />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings/notifications"
        element={
          <ProtectedRoute>
            <NotificationManager />
          </ProtectedRoute>
        }
      />

      {/* Phase 3: AI Recommendations */}
      <Route
        path="/recommendations"
        element={
          <ProtectedRoute>
            <RecommendationsPage />
          </ProtectedRoute>
        }
      />
      


      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
