/**
 * Dashboard Page - Enhanced with Wellness Snapshot
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaComments, FaBook, FaSignOutAlt, FaBrain, FaChartLine, FaHeart, FaLightbulb, FaCalendarCheck, FaTimes } from 'react-icons/fa';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout, isAnonymous } = useAuth();
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState(null);
  
  // Wellness tips data
  const wellnessTips = {
    morning: {
      title: '🌅 Morning Routine',
      description: 'Start your day with 5 minutes of mindfulness meditation or deep breathing exercises.',
      fullContent: {
        tip: 'Create a Powerful Morning Routine',
        details: [
          '• Wake up 10 minutes earlier to avoid rushing',
          '• Practice 5 minutes of deep breathing or meditation',
          '• Write down 3 things you\'re grateful for',
          '• Set one positive intention for your day',
          '• Do light stretching or gentle movement'
        ],
        exercise: 'Try the 4-7-8 breathing technique: Inhale for 4 counts, hold for 7, exhale for 8. Repeat 4 times.',
        goalSuggestion: 'Add "Morning mindfulness - 5 minutes" to your daily goals'
      }
    },
    selfcare: {
      title: '💚 Self-Care',
      description: 'Remember to take breaks during study sessions. Your mental health matters!',
      fullContent: {
        tip: 'Prioritize Your Well-being',
        details: [
          '• Take a 10-15 minute break every hour of studying',
          '• Practice the Pomodoro Technique (25min work, 5min break)',
          '• Step outside for fresh air and natural light',
          '• Stay hydrated - aim for 8 glasses of water daily',
          '• Connect with friends or family regularly'
        ],
        exercise: 'Self-Care Check-in: Rate your energy, mood, and stress level on a scale of 1-10. What does your body need right now?',
        goalSuggestion: 'Add "Take 3 study breaks" or "Drink 8 glasses of water" to your goals'
      }
    },
    stress: {
      title: '🧘 Stress Management',
      description: 'Practice the 5-4-3-2-1 grounding technique when feeling overwhelmed.',
      fullContent: {
        tip: 'Master the 5-4-3-2-1 Grounding Technique',
        details: [
          '• 5 things you can see around you',
          '• 4 things you can physically touch',
          '• 3 things you can hear',
          '• 2 things you can smell',
          '• 1 thing you can taste'
        ],
        exercise: 'When stressed, pause and slowly go through each step. This technique helps bring you back to the present moment and reduces anxiety.',
        goalSuggestion: 'Add "Practice grounding technique when stressed" to your wellness goals'
      }
    },
    sleep: {
      title: '🌙 Better Sleep',
      description: 'Maintain a consistent sleep schedule and avoid screens 1 hour before bed.',
      fullContent: {
        tip: 'Optimize Your Sleep for Better Mental Health',
        details: [
          '• Go to bed and wake up at the same time daily',
          '• Create a relaxing bedtime routine (30-60 minutes)',
          '• Keep your bedroom cool, dark, and quiet',
          '• Avoid caffeine 6 hours before bedtime',
          '• No screens 1 hour before sleep (use blue light filters if necessary)'
        ],
        exercise: 'Progressive muscle relaxation: Starting from your toes, tense each muscle group for 5 seconds, then release. Work your way up to your head.',
        goalSuggestion: 'Add "No screens 1 hour before bed" or "8 hours of sleep nightly" to your goals'
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  // Fetch wellness data
  useEffect(() => {
    if (user && !isAnonymous) {
      fetchWellnessData();
    } else {
      setLoading(false);
    }
  }, [user, isAnonymous]);
  
  const fetchWellnessData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      // Fetch current mood, mood history, and summary in parallel
      const [currentRes, historyRes, summaryRes] = await Promise.all([
        axios.get('/api/mood/current', config).catch(() => ({ data: { data: null } })),
        axios.get('/api/mood/history?days=7', config).catch(() => ({ data: { data: [] } })),
        axios.get('/api/mood/summary?days=7', config).catch(() => ({ data: { data: [] } }))
      ]);
      
      setCurrentMood(currentRes.data.data);
      setMoodHistory(historyRes.data.data || []);
      setMoodSummary(summaryRes.data.data || []);
    } catch (error) {
      console.error('Error fetching wellness data:', error);
      // Set empty states on error
      setCurrentMood(null);
      setMoodHistory([]);
      setMoodSummary([]);
    } finally {
      setLoading(false);
    }
  };
  
  const openModal = (modalType) => {
    setActiveModal(modalType);
  };
  
  const closeModal = () => {
    setActiveModal(null);
  };
  
  const addToGoals = (goalTitle) => {
    // This would integrate with the goals system
    navigate('/goals-planner');
    closeModal();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-primary-600 p-3 rounded-full">
              <FaBrain className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Welcome back{user ? `, ${user.name}` : ''}!</p>
            </div>
          </div>
          {user && (
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* User Info Card */}
        {user && !isAnonymous && (
          <div className="card mb-8 animate-fadeIn">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
                <FaUser className="text-white text-2xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                <p className="text-gray-600">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Anonymous Mode Notice */}
        {isAnonymous && (
          <div className="card mb-8 bg-yellow-50 border border-yellow-200 animate-fadeIn">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">🔒</div>
              <div>
                <h3 className="text-lg font-bold text-yellow-900">Anonymous Mode</h3>
                <p className="text-yellow-800">Your conversations are private and not being saved.</p>
              </div>
            </div>
          </div>
        )}
        
        {/* My Wellness Snapshot - Only for logged-in users */}
        {user && !isAnonymous && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">My Wellness Snapshot</h2>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card animate-pulse">
                    <div className="h-32 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Current Mood Widget */}
                <CurrentMoodCard mood={currentMood} />
                
                {/* Mood Trend Chart Widget */}
                <div className="md:col-span-1 bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">My Mood This Week</h3>
                  {moodHistory.length > 0 ? (
                    <MoodTrendChart data={moodHistory} />
                  ) : (
                    <div className="h-48 flex items-center justify-center text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">📊</div>
                        <p>Start logging moods to see trends</p>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Mood Distribution Widget */}
                <div className="md:col-span-1 bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">My Moods at a Glance</h3>
                  {moodSummary.length > 0 ? (
                    <MoodDonutChart data={moodSummary} />
                  ) : (
                    <div className="h-48 flex items-center justify-center text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">🎯</div>
                        <p>Log more moods to see distribution</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Actions */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Chat Card */}
          <div
            onClick={() => navigate('/chat')}
            className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-600 transition-colors">
                <FaComments className="text-primary-600 text-xl group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">AI Chat Support</h3>
            </div>
            <p className="text-gray-600">
              Talk to our AI companion about your feelings and get empathetic support.
            </p>
          </div>

          {/* Resources Card */}
          <div
            onClick={() => navigate('/resources')}
            className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-600 transition-colors">
                <FaBook className="text-green-600 text-xl group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Resource Hub</h3>
            </div>
            <p className="text-gray-600">
              Explore articles, exercises, and wellness tips tailored to your needs.
            </p>
          </div>

          {/* Mood Journal Card */}
          <div
            onClick={() => navigate('/mood-journal')}
            className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center group-hover:bg-pink-600 transition-colors">
                <FaHeart className="text-pink-600 text-xl group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Mood Journal</h3>
            </div>
            <p className="text-gray-600">
              Track your daily emotions and discover patterns in your mental wellness journey.
            </p>
          </div>

          {/* AI Recommendations Card */}
          <div
            onClick={() => navigate('/recommendations')}
            className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                <FaLightbulb className="text-indigo-600 text-xl group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Recommendations</h3>
            </div>
            <p className="text-gray-600">
              Get AI-powered personalized resources based on your emotions and chat history.
            </p>
          </div>
          
          {/* My Goals & Planner Card - NEW */}
          <div
            onClick={() => navigate('/goals-planner')}
            className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-600 transition-colors">
                <FaCalendarCheck className="text-orange-600 text-xl group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">My Goals & Planner</h3>
            </div>
            <p className="text-gray-600">
              Set personal wellness goals and schedule your time for study, breaks, and self-care.
            </p>
          </div>

          {/* Admin Analytics Card - NEW (only for admins) */}
          {user?.role === 'admin' && (
            <div
              onClick={() => navigate('/admin/analytics')}
              className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
            >
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-600 transition-colors">
                  <FaChartLine className="text-orange-600 text-xl group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Analytics</h3>
              </div>
              <p className="text-gray-600">
                View comprehensive insights into platform usage, emotions, and trends.
              </p>
            </div>
          )}

          {/* Profile Card */}
          <div
            onClick={() => navigate('/profile')}
            className="card hover:shadow-xl transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                <FaUser className="text-purple-600 text-xl group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Your Profile</h3>
            </div>
            <p className="text-gray-600">
              View and manage your account settings and preferences.
            </p>
          </div>
        </div>

        {/* Daily Wellness Tips - Now Interactive */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Daily Wellness Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div 
              onClick={() => openModal('morning')}
              className="card bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
            >
              <h3 className="text-lg font-bold text-blue-900 mb-2">🌅 Morning Routine</h3>
              <p className="text-blue-800 mb-3">
                Start your day with 5 minutes of mindfulness meditation or deep breathing exercises.
              </p>
              <div className="text-blue-600 text-sm font-medium">Click for detailed guide →</div>
            </div>
            <div 
              onClick={() => openModal('selfcare')}
              className="card bg-gradient-to-br from-green-50 to-green-100 border border-green-200 cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
            >
              <h3 className="text-lg font-bold text-green-900 mb-2">💚 Self-Care</h3>
              <p className="text-green-800 mb-3">
                Remember to take breaks during study sessions. Your mental health matters!
              </p>
              <div className="text-green-600 text-sm font-medium">Click for detailed guide →</div>
            </div>
            <div 
              onClick={() => openModal('stress')}
              className="card bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
            >
              <h3 className="text-lg font-bold text-purple-900 mb-2">🧘 Stress Management</h3>
              <p className="text-purple-800 mb-3">
                Practice the 5-4-3-2-1 grounding technique when feeling overwhelmed.
              </p>
              <div className="text-purple-600 text-sm font-medium">Click for detailed guide →</div>
            </div>
            <div 
              onClick={() => openModal('sleep')}
              className="card bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200 cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
            >
              <h3 className="text-lg font-bold text-pink-900 mb-2">🌙 Better Sleep</h3>
              <p className="text-pink-800 mb-3">
                Maintain a consistent sleep schedule and avoid screens 1 hour before bed.
              </p>
              <div className="text-pink-600 text-sm font-medium">Click for detailed guide →</div>
            </div>
          </div>
        </div>

        {/* Emergency Resources */}
        <div className="mt-12 card bg-red-50 border-2 border-red-300">
          <h2 className="text-2xl font-bold text-red-900 mb-4">🚨 Emergency Resources</h2>
          <p className="text-red-800 mb-4">
            If you're experiencing a mental health crisis, please reach out for immediate help:
          </p>
          <ul className="space-y-2 text-red-800">
            <li><strong>National Suicide Prevention Lifeline:</strong> 988</li>
            <li><strong>Crisis Text Line:</strong> Text HOME to 741741</li>
            <li><strong>Campus Counseling Center:</strong> Contact your university's mental health services</li>
          </ul>
        </div>
        
        {/* Wellness Tips Modal */}
        {activeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {wellnessTips[activeModal]?.fullContent.tip}
                  </h3>
                  <button
                    onClick={closeModal}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Key Strategies:</h4>
                    <ul className="space-y-2 text-gray-700">
                      {wellnessTips[activeModal]?.fullContent.details.map((detail, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-green-500 mr-2">✓</span>
                          {detail.replace('• ', '')}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-blue-900 mb-2">Try This Exercise:</h4>
                    <p className="text-blue-800">{wellnessTips[activeModal]?.fullContent.exercise}</p>
                  </div>
                  
                  <div className="bg-green-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-green-900 mb-2">Goal Suggestion:</h4>
                    <p className="text-green-800 mb-3">{wellnessTips[activeModal]?.fullContent.goalSuggestion}</p>
                    <button
                      onClick={() => addToGoals(wellnessTips[activeModal]?.fullContent.goalSuggestion)}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Add to My Goals
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
