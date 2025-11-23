/**
 * Chat Page - AI Mental Health Support Chat Interface
 */

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import chatService from '../services/chatService';
import { FaPaperPlane, FaRobot, FaUser, FaBrain } from 'react-icons/fa';
import GamificationHub from '../components/GamificationHub';
import Resources from './Resources';
import Dashboard from './Dashboard';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [activeView, setActiveView] = useState('chat');
  
  const { user, isAnonymous } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Generate session ID on mount
  useEffect(() => {
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);

    // Add welcome message
    setMessages([
      {
        sender: 'bot',
        text: `Hello${user ? ` ${user.name}` : ''}! 👋 I'm here to support you. How are you feeling today?`,
        timestamp: new Date(),
      },
    ]);
  }, [user]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim()) return;

    const userMessage = {
      sender: 'user',
      text: inputMessage,
      timestamp: new Date(),
    };

    // Add user message to UI
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      // Send message to backend
      const response = await chatService.sendMessage(inputMessage, sessionId);

      // Add bot response
      const botMessage = {
        sender: 'bot',
        text: response.botResponse.text,
        emotion: response.userMessage.emotion,
        confidence: response.userMessage.confidence,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      
      // Add error message
      const errorMessage = {
        sender: 'bot',
        text: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date(),
        isError: true,
      };
      
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleClearChat = async () => {
    // Confirm with user
    const ok = window.confirm('Clear this conversation? This will remove the current session data.');
    if (!ok) return;

    try {
      if (sessionId) {
        await chatService.clearChat(sessionId);
      }
    } catch (err) {
      console.warn('Failed to clear chat on server:', err);
      // proceed to clear UI regardless (safe local reset)
    }

    // Reset session and messages in UI
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    setMessages([
      {
        sender: 'bot',
        text: `Hello${user ? ` ${user.name}` : ''}! 👋 I'm here to support you. How are you feeling today?`,
        timestamp: new Date(),
      },
    ]);
    inputRef.current?.focus();
  };

  const getEmotionColor = (emotion) => {
    const emotionColors = {
      joy: 'text-yellow-500',
      sadness: 'text-blue-500',
      anger: 'text-red-500',
      fear: 'text-purple-500',
      anxiety: 'text-orange-500',
      love: 'text-pink-500',
      surprise: 'text-teal-500',
      neutral: 'text-gray-500',
    };
    return emotionColors[emotion?.toLowerCase()] || 'text-gray-500';
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-primary-600 p-2 rounded-full">
            <FaBrain className="text-white text-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">APEX Chat</h1>
            <p className="text-sm text-gray-600">
              {isAnonymous ? 'Anonymous Mode' : 'Your safe space to share'}
            </p>
          </div>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveView('chat')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeView === 'chat'
                ? 'bg-primary-600 text-white'
                : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveView('gamification')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeView === 'gamification'
                ? 'bg-primary-600 text-white'
                : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
            }`}
          >
            Gamification Hub
          </button>
          <button
            onClick={() => setActiveView('resources')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeView === 'resources'
                ? 'bg-primary-600 text-white'
                : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
            }`}
          >
            Resources
          </button>
          <button
            onClick={() => setActiveView('dashboard')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeView === 'dashboard'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={handleClearChat}
            className={`px-4 py-2 rounded-lg transition-colors bg-red-100 text-red-700 hover:bg-red-200`}
            title="Clear conversation"
          >
            Clear Chat
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Chat View */}
        {activeView === 'chat' && (
          <>
            {/* Messages Container */}
            <div className="px-4 py-6 space-y-4">
              <div className="max-w-4xl mx-auto">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex items-start space-x-3 animate-fadeIn ${
                      message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                        message.sender === 'user'
                          ? 'bg-primary-600'
                          : 'bg-secondary-600'
                      }`}
                    >
                      {message.sender === 'user' ? (
                        <FaUser className="text-white" />
                      ) : (
                        <FaRobot className="text-white" />
                      )}
                    </div>

                    {/* Message Bubble */}
                    <div
                      className={`max-w-xl rounded-2xl px-4 py-3 ${
                        message.sender === 'user'
                          ? 'bg-primary-600 text-white'
                          : message.isError
                          ? 'bg-red-100 text-red-800'
                          : 'bg-white text-gray-900 shadow-md'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{message.text}</p>
                      
                      {/* Emotion Tag */}
                      {message.emotion && message.sender === 'bot' && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <span className="text-xs text-gray-600">
                            Detected emotion:{' '}
                            <span className={`font-medium ${getEmotionColor(message.emotion)}`}>
                              {message.emotion}
                            </span>
                            {message.confidence && (
                              <span className="text-gray-500">
                                {' '}({Math.round(message.confidence * 100)}% confidence)
                              </span>
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {loading && (
                  <div className="flex items-start space-x-3 animate-fadeIn">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary-600 flex items-center justify-center">
                      <FaRobot className="text-white" />
                    </div>
                    <div className="bg-white rounded-2xl px-4 py-3 shadow-md">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <div className="bg-white border-t border-gray-200 px-6 py-4">
              <div className="max-w-4xl mx-auto">
                <form onSubmit={handleSendMessage} className="flex space-x-4">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Share how you're feeling..."
                    disabled={loading}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  />
                  <button
                    type="submit"
                    disabled={loading || !inputMessage.trim()}
                    className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-2"
                  >
                    <FaPaperPlane />
                    <span>Send</span>
                  </button>
                </form>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  {isAnonymous ? '🔒 Your messages are not being saved' : '💬 Your conversation is private and secure'}
                </p>
              </div>
            </div>
          </>
        )}

        {/* Gamification Hub View */}
        {activeView === 'gamification' && <GamificationHub />}

        {/* Resources View */}
        {activeView === 'resources' && <Resources />}

        {/* Dashboard View */}
        {activeView === 'dashboard' && <Dashboard />}
      </div>
    </div>
  );
};

export default Chat;
