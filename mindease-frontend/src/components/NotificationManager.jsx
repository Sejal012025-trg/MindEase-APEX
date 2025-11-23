import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Check, X, Settings } from 'lucide-react';
import { useNotifications, registerServiceWorker } from '../utils/notificationService';

const NotificationManager = () => {
  const {
    permission,
    isSubscribed,
    loading,
    requestPermission,
    subscribe,
    unsubscribe,
    showNotification
  } = useNotifications();

  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    appointments: true,
    forumReplies: true,
    aiSuggestions: true,
    dailyReminders: false,
    weeklyDigest: false
  });

  useEffect(() => {
    // Register service worker on mount
    registerServiceWorker().catch(console.error);
    
    // Load preferences from backend
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/notifications/preferences', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPreferences(data);
      }
    } catch (error) {
      console.error('Failed to load preferences:', error);
    }
  };

  const savePreferences = async (newPreferences) => {
    try {
      const response = await fetch('http://localhost:5000/api/notifications/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newPreferences)
      });

      if (response.ok) {
        setPreferences(newPreferences);
        showNotification('Settings Updated', {
          body: 'Your notification preferences have been saved',
          tag: 'settings-saved'
        });
      }
    } catch (error) {
      console.error('Failed to save preferences:', error);
    }
  };

  const handleEnableNotifications = async () => {
    // Step 1: Request permission
    const granted = await requestPermission();
    
    if (granted) {
      // Step 2: Subscribe to push notifications
      const subscribed = await subscribe();
      
      if (subscribed) {
        // Show welcome notification
        showNotification('Notifications Enabled! 🎉', {
          body: 'You\'ll now receive important updates from APEX',
          tag: 'welcome',
          requireInteraction: false
        });
      }
    }
  };

  const handleDisableNotifications = async () => {
    const confirmed = window.confirm('Are you sure you want to disable notifications?');
    
    if (confirmed) {
      await unsubscribe();
    }
  };

  const handleTestNotification = () => {
    showNotification('Test Notification', {
      body: 'This is a test notification from APEX',
      tag: 'test',
      vibrate: [200, 100, 200],
      actions: [
        { action: 'open', title: 'Open App' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    });
  };

  const handlePreferenceChange = (key) => {
    const newPreferences = {
      ...preferences,
      [key]: !preferences[key]
    };
    savePreferences(newPreferences);
  };

  const getStatusColor = () => {
    if (permission === 'granted' && isSubscribed) return 'text-green-600';
    if (permission === 'denied') return 'text-red-600';
    return 'text-gray-600';
  };

  const getStatusText = () => {
    if (permission === 'denied') return 'Blocked';
    if (permission === 'granted' && isSubscribed) return 'Active';
    if (permission === 'granted' && !isSubscribed) return 'Inactive';
    return 'Not enabled';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {isSubscribed ? (
            <Bell className="w-6 h-6 text-green-600" />
          ) : (
            <BellOff className="w-6 h-6 text-gray-400" />
          )}
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Push Notifications
            </h3>
            <p className={`text-sm ${getStatusColor()}`}>
              Status: {getStatusText()}
            </p>
          </div>
        </div>
        
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-gray-100 rounded-lg transition"
        >
          <Settings className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Main Action */}
      {permission === 'denied' ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-800 text-sm mb-2">
            Notifications are blocked in your browser. To enable:
          </p>
          <ol className="text-red-700 text-sm list-decimal list-inside space-y-1">
            <li>Click the lock icon in your address bar</li>
            <li>Find "Notifications" in the permissions list</li>
            <li>Change it to "Allow"</li>
            <li>Refresh this page</li>
          </ol>
        </div>
      ) : !isSubscribed ? (
        <button
          onClick={handleEnableNotifications}
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 
                   transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center 
                   justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Enabling...
            </>
          ) : (
            <>
              <Bell className="w-5 h-5" />
              Enable Notifications
            </>
          )}
        </button>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg">
            <Check className="w-5 h-5" />
            <span className="text-sm font-medium">
              Notifications are enabled and working
            </span>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleTestNotification}
              className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 
                       transition text-sm"
            >
              Send Test
            </button>
            
            <button
              onClick={handleDisableNotifications}
              disabled={loading}
              className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200 
                       transition text-sm disabled:opacity-50"
            >
              Disable
            </button>
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && isSubscribed && (
        <div className="mt-6 pt-6 border-t">
          <h4 className="font-semibold text-gray-800 mb-4">
            Notification Preferences
          </h4>
          
          <div className="space-y-3">
            {[
              {
                key: 'appointments',
                label: 'Appointment Reminders',
                description: 'Get notified before scheduled appointments'
              },
              {
                key: 'forumReplies',
                label: 'Forum Replies',
                description: 'When someone replies to your posts'
              },
              {
                key: 'aiSuggestions',
                label: 'AI Suggestions',
                description: 'Personalized wellness recommendations'
              },
              {
                key: 'dailyReminders',
                label: 'Daily Check-in',
                description: 'Daily reminders to log your mood'
              },
              {
                key: 'weeklyDigest',
                label: 'Weekly Digest',
                description: 'Summary of your wellness progress'
              }
            ].map(({ key, label, description }) => (
              <div
                key={key}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-800 text-sm">{label}</p>
                  <p className="text-xs text-gray-600 mt-1">{description}</p>
                </div>
                
                <button
                  onClick={() => handlePreferenceChange(key)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    preferences[key] ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full 
                              shadow-md transition-transform ${
                                preferences[key] ? 'translate-x-5' : 'translate-x-0'
                              }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Section */}
      <div className="mt-6 pt-6 border-t">
        <h4 className="font-semibold text-gray-800 mb-2 text-sm">
          About Notifications
        </h4>
        <ul className="text-xs text-gray-600 space-y-2">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
            <span>Receive timely reminders for appointments and wellness activities</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
            <span>Stay updated with forum discussions and community activity</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
            <span>Get personalized AI-powered wellness suggestions</span>
          </li>
          <li className="flex items-start gap-2">
            <X className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <span>Your data is secure and we never spam</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default NotificationManager;
