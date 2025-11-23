import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Bot, User, Loader, AlertCircle, BookOpen, 
  MessageCircle, Calendar, Activity, X 
} from 'lucide-react';
import enhancedChatService from '../../services/enhancedChatService';

const EnhancedAIChat = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm APEX AI, your enhanced mental health companion powered by advanced AI technology. I combine specialized mental health knowledge with natural conversation abilities to provide you with personalized support. How are you feeling today? 😊",
      openai_enhanced: true,
      response_type: 'welcome',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedActions, setSuggestedActions] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Use enhanced chat service to connect to OpenAI-powered chatbot
      const response = await enhancedChatService.sendMessage(input);

      // Extract data from the API response structure
      const data = response.data || response;

      const aiMessage = {
        role: 'assistant',
        content: data.response,
        response_type: data.response_type,
        openai_enhanced: data.openai_enhanced,
        emotion_detected: data.emotion_detected,
        crisis_detected: data.crisis_detected,
        confidence: data.confidence,
        suggested_resources: data.suggested_resources || [],
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Handle suggested resources if provided
      if (data.suggested_resources && data.suggested_resources.length > 0) {
        setSuggestedActions(data.suggested_resources);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestedAction = (action) => {
    switch (action) {
      case 'book_counselor':
        window.location.href = '/counseling';
        break;
      case 'join_forum':
        window.location.href = '/forum';
        break;
      case 'journal_entry':
        window.location.href = '/journal';
        break;
      case 'breathing_exercise':
        // Open breathing exercise modal or page
        alert('Opening breathing exercise...');
        break;
      default:
        break;
    }
  };

  const quickPrompts = [
    "I'm feeling anxious about exams",
    "I feel lonely and isolated",
    "I'm stressed about my future",
    "I need help managing my time"
  ];

  const ActionButton = ({ action }) => {
    const actionConfig = {
      book_counselor: {
        icon: Calendar,
        label: 'Book a Counselor',
        color: 'indigo'
      },
      join_forum: {
        icon: MessageCircle,
        label: 'Join Community Forum',
        color: 'purple'
      },
      journal_entry: {
        icon: BookOpen,
        label: 'Write in Journal',
        color: 'green'
      },
      breathing_exercise: {
        icon: Activity,
        label: 'Breathing Exercise',
        color: 'blue'
      }
    };

    const config = actionConfig[action] || null;
    if (!config) return null;

    const Icon = config.icon;

    return (
      <button
        onClick={() => handleSuggestedAction(action)}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-${config.color}-200 bg-${config.color}-50 text-${config.color}-700 hover:bg-${config.color}-100 transition-colors text-sm font-medium`}
      >
        <Icon className="w-4 h-4" />
        {config.label}
      </button>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="header flex items-center gap-3">
            {/* APEX Logo */}
            <div className="apex-logo-container">
              <img 
                src="/apex-logo.jpg" 
                alt="APEX Logo" 
                className="apex-logo h-10 object-contain"
                onError={(e) => {
                  // Fallback to original design if logo not found
                  e.target.style.display = 'none';
                  e.target.nextElementSibling.style.display = 'flex';
                }}
              />
              {/* Fallback content (hidden by default) */}
              <div className="fallback-header hidden items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">APEX AI Enhanced</h1>
                  <p className="text-sm text-gray-500">OpenAI-powered mental health support</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span className="text-sm text-gray-600">Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
            )}
            
            <div
              className={`max-w-2xl rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : message.isError
                  ? 'bg-red-50 text-red-900 border border-red-200'
                  : 'bg-white text-gray-900 shadow-sm border border-gray-100'
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              
              {message.crisis_detected && (
                <div className="mt-3 pt-3 border-t border-red-200">
                  <div className="flex items-start gap-2 text-red-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Crisis Support Available</p>
                      <p className="text-xs mt-1">If you're in immediate danger, please call 911 or 988.</p>
                    </div>
                  </div>
                </div>
              )}

              {message.emotion_detected && !message.crisis_detected && (
                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <span>Detected emotion:</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-medium">
                    {message.emotion_detected}
                  </span>
                  {message.confidence && (
                    <span className="text-gray-400">({Math.round(message.confidence * 100)}%)</span>
                  )}
                </div>
              )}

              {message.openai_enhanced && (
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    OpenAI Enhanced
                  </span>
                  {message.response_type && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                      {message.response_type}
                    </span>
                  )}
                </div>
              )}

              <p className="text-xs mt-2 opacity-60">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {message.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-indigo-600" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2">
                <Loader className="w-4 h-4 animate-spin text-indigo-600" />
                <span className="text-sm text-gray-600">APEX is thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Actions */}
      {suggestedActions.length > 0 && (
        <div className="px-6 py-3 bg-white border-t border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium text-gray-700">Suggested for you:</span>
            <button
              onClick={() => setSuggestedActions([])}
              className="ml-auto text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestedActions.map((action, idx) => (
              <ActionButton key={idx} action={action} />
            ))}
          </div>
        </div>
      )}

      {/* Quick Prompts */}
      {messages.length <= 2 && (
        <div className="px-6 py-3 bg-white border-t border-gray-200">
          <p className="text-sm font-medium text-gray-700 mb-2">Quick start:</p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => setInput(prompt)}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:border-indigo-500 hover:bg-indigo-50 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Share what's on your mind..."
            rows={1}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            style={{ minHeight: '52px', maxHeight: '120px' }}
          />
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
};

export default EnhancedAIChat;
