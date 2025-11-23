/**
 * Recommendations Page - Phase 3
 * AI-powered personalized resource recommendations
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import ResourceCard from '../components/ResourceCard';

const RecommendationsPage = () => {
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedEmotion, setSelectedEmotion] = useState('all');
  const [helpfulResources, setHelpfulResources] = useState(new Set());

  const emotions = [
    { value: 'all', label: 'All', emoji: '🌟' },
    { value: 'anxiety', label: 'Anxiety', emoji: '😰' },
    { value: 'sadness', label: 'Sadness', emoji: '😢' },
    { value: 'stress', label: 'Stress', emoji: '😫' },
    { value: 'anger', label: 'Anger', emoji: '😠' },
    { value: 'fear', label: 'Fear', emoji: '😨' },
  ];

  useEffect(() => {
    fetchRecommendations();
  }, [selectedEmotion]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      let url = '/api/recommendations';
      if (selectedEmotion !== 'all') {
        url = `/api/recommendations/emotion/${selectedEmotion}`;
      }

      const response = await axios.get(url, config);
      setRecommendations(response.data.data || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      if (error.response?.status === 404) {
        setRecommendations([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMarkHelpful = async (resourceId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `/api/recommendations/${resourceId}/helpful`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setHelpfulResources((prev) => new Set(prev).add(resourceId));
    } catch (error) {
      console.error('Error marking resource as helpful:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Finding personalized resources...</p>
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Personalized Recommendations</h1>
        <p className="text-gray-600">
          AI-powered resources tailored to your emotional journey
        </p>
      </div>

      {/* Info Banner */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 mb-6 border border-indigo-100"
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">How Recommendations Work</h3>
            <p className="text-sm text-gray-700">
              Our AI analyzes your chat history and mood patterns to suggest resources that best match your needs. 
              Resources are ranked by relevance score, with higher scores indicating better matches.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Emotion Filter */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Filter by emotion:</span>
          {emotions.map((emotion) => (
            <button
              key={emotion.value}
              onClick={() => setSelectedEmotion(emotion.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
                selectedEmotion === emotion.value
                  ? 'bg-indigo-100 border-indigo-400 text-indigo-900 font-semibold'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="text-xl">{emotion.emoji}</span>
              <span className="text-sm">{emotion.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations Grid */}
      {recommendations.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-lg shadow-md p-12 text-center"
        >
          <svg className="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No Recommendations Yet</h3>
          <p className="text-gray-600 mb-6">
            {selectedEmotion === 'all'
              ? 'Start chatting with our AI or log your moods to get personalized recommendations!'
              : `No resources found for ${selectedEmotion}. Try selecting a different emotion.`}
          </p>
          {selectedEmotion !== 'all' && (
            <button
              onClick={() => setSelectedEmotion('all')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Show All Recommendations
            </button>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((rec, index) => (
            <motion.div
              key={rec.resource._id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <ResourceCard
                resource={rec.resource}
                relevanceScore={rec.relevance_score}
                reason={rec.reason}
                onMarkHelpful={handleMarkHelpful}
                isHelpful={helpfulResources.has(rec.resource._id)}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Footer */}
      {recommendations.length > 0 && (
        <div className="mt-8 text-center">
          <button
            onClick={fetchRecommendations}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2 mx-auto"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Recommendations
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default RecommendationsPage;
