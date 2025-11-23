/**
 * Mood Journal Page - Phase 3
 * User mood tracking and history visualization
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import MoodHistoryChart from '../components/Charts/MoodHistoryChart';
import MoodSummaryCard from '../components/Charts/MoodSummaryCard';

const MoodJournal = () => {
  const [loading, setLoading] = useState(false);
  const [moodHistory, setMoodHistory] = useState([]);
  const [moodSummary, setMoodSummary] = useState([]);
  const [todayMoods, setTodayMoods] = useState([]);
  const [showLogForm, setShowLogForm] = useState(false);
  const [dateRange, setDateRange] = useState(30);

  const [formData, setFormData] = useState({
    emotion: 'neutral',
    intensity: 5,
    note: '',
    triggers: '',
  });

  const emotions = [
    { value: 'joy', label: 'Joy', emoji: '😊', color: 'bg-yellow-100 border-yellow-400' },
    { value: 'sadness', label: 'Sadness', emoji: '😢', color: 'bg-blue-100 border-blue-400' },
    { value: 'anger', label: 'Anger', emoji: '😠', color: 'bg-red-100 border-red-400' },
    { value: 'fear', label: 'Fear', emoji: '😨', color: 'bg-purple-100 border-purple-400' },
    { value: 'anxiety', label: 'Anxiety', emoji: '😰', color: 'bg-orange-100 border-orange-400' },
    { value: 'calm', label: 'Calm', emoji: '😌', color: 'bg-teal-100 border-teal-400' },
    { value: 'stressed', label: 'Stressed', emoji: '😫', color: 'bg-red-100 border-red-400' },
    { value: 'hopeful', label: 'Hopeful', emoji: '🤗', color: 'bg-green-100 border-green-400' },
    { value: 'frustrated', label: 'Frustrated', emoji: '😤', color: 'bg-orange-100 border-orange-400' },
    { value: 'content', label: 'Content', emoji: '😊', color: 'bg-green-100 border-green-400' },
    { value: 'excited', label: 'Excited', emoji: '🤩', color: 'bg-yellow-100 border-yellow-400' },
    { value: 'neutral', label: 'Neutral', emoji: '😐', color: 'bg-gray-100 border-gray-400' },
  ];

  useEffect(() => {
    fetchMoodData();
  }, [dateRange]);

  const fetchMoodData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [historyRes, summaryRes, todayRes] = await Promise.all([
        axios.get(`/api/mood/history?days=${dateRange}`, config),
        axios.get(`/api/mood/summary?days=7`, config),
        axios.get('/api/mood/today', config),
      ]);

      setMoodHistory(historyRes.data.data || []);
      setMoodSummary(summaryRes.data.data || []);
      setTodayMoods(todayRes.data.data || []);
    } catch (error) {
      console.error('Error fetching mood data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const triggersArray = formData.triggers
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      await axios.post(
        '/api/mood/log',
        {
          emotion: formData.emotion,
          intensity: parseInt(formData.intensity),
          note: formData.note,
          triggers: triggersArray,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Reset form
      setFormData({
        emotion: 'neutral',
        intensity: 5,
        note: '',
        triggers: '',
      });
      setShowLogForm(false);

      // Refresh data
      fetchMoodData();
    } catch (error) {
      console.error('Error logging mood:', error);
      alert('Failed to log mood. Please try again.');
    }
  };

  if (loading && moodHistory.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading mood journal...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="p-6 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mood Journal</h1>
        <p className="text-gray-600">Track your emotions and discover patterns over time</p>
      </div>

      {/* Today's Moods */}
      {todayMoods.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 mb-6 border border-indigo-100"
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Today's Moods</h2>
          <div className="flex flex-wrap gap-3">
            {todayMoods.map((mood) => {
              const emotionData = emotions.find((e) => e.value === mood.emotion);
              return (
                <div
                  key={mood._id}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${emotionData?.color || 'bg-gray-100 border-gray-400'}`}
                >
                  <span className="text-2xl">{emotionData?.emoji || '😐'}</span>
                  <div>
                    <p className="font-medium text-sm capitalize">{mood.emotion}</p>
                    <p className="text-xs text-gray-600">Intensity: {mood.intensity}/10</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Log Mood Button */}
      <div className="mb-6">
        <button
          onClick={() => setShowLogForm(!showLogForm)}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 font-medium"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {showLogForm ? 'Cancel' : 'Log Mood'}
        </button>
      </div>

      {/* Log Mood Form */}
      {showLogForm && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-white rounded-lg shadow-md p-6 mb-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">How are you feeling?</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Emotion Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Select Emotion</label>
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {emotions.map((emotion) => (
                  <button
                    key={emotion.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, emotion: emotion.value })}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      formData.emotion === emotion.value
                        ? `${emotion.color} shadow-md scale-105`
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-3xl">{emotion.emoji}</span>
                    <span className="text-xs font-medium text-gray-700">{emotion.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity Slider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Intensity: {formData.intensity}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.intensity}
                onChange={(e) => setFormData({ ...formData, intensity: e.target.value })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note (optional)
              </label>
              <textarea
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                rows={3}
                maxLength={500}
                placeholder="What's on your mind?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">{formData.note.length}/500 characters</p>
            </div>

            {/* Triggers */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Triggers (optional, comma-separated)
              </label>
              <input
                type="text"
                value={formData.triggers}
                onChange={(e) => setFormData({ ...formData, triggers: e.target.value })}
                placeholder="e.g., work, family, health"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Save Mood Entry
            </button>
          </form>
        </motion.div>
      )}

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">View History:</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mood History Chart */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow-md p-6 lg:col-span-2"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Mood Trends</h2>
          <MoodHistoryChart data={moodHistory} />
        </motion.div>

        {/* Mood Summary */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">7-Day Summary</h2>
          <MoodSummaryCard data={moodSummary} emotions={emotions} />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default MoodJournal;
