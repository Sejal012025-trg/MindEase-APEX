/**
 * Resource Card Component - Enhanced for Recommendations
 * Displays resource with relevance score and helpful button
 */

import { motion } from 'framer-motion';
import { useState } from 'react';

const ResourceCard = ({ resource, relevanceScore, reason, onMarkHelpful, isHelpful }) => {
  const [showFullDescription, setShowFullDescription] = useState(false);

  const categoryColors = {
    article: 'bg-blue-100 text-blue-800',
    video: 'bg-purple-100 text-purple-800',
    podcast: 'bg-pink-100 text-pink-800',
    exercise: 'bg-green-100 text-green-800',
    guide: 'bg-orange-100 text-orange-800',
  };

  const categoryIcons = {
    article: '📄',
    video: '🎥',
    podcast: '🎧',
    exercise: '🧘',
    guide: '📚',
  };

  // Truncate description if too long
  const maxDescLength = 150;
  const shouldTruncate = resource.description && resource.description.length > maxDescLength;
  const displayDescription = shouldTruncate && !showFullDescription
    ? resource.description.substring(0, maxDescLength) + '...'
    : resource.description;

  // Get relevance color
  const getRelevanceColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800 border-green-300';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const handleViewResource = () => {
    // Open resource URL if available
    if (resource.url) {
      window.open(resource.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300 }}
      className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow p-6 h-full flex flex-col"
    >
      {/* Header with Category and Relevance Score */}
      <div className="flex items-start justify-between mb-4">
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${categoryColors[resource.category] || 'bg-gray-100 text-gray-800'}`}>
          <span>{categoryIcons[resource.category] || '📌'}</span>
          {resource.category}
        </span>
        {relevanceScore !== undefined && (
          <div className="group relative">
            <div className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${getRelevanceColor(relevanceScore)}`}>
              {relevanceScore}% match
            </div>
            <div className="absolute right-0 mt-2 w-48 bg-gray-900 text-white text-xs rounded-lg p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              {reason || 'AI-powered relevance score based on your chat history and mood patterns'}
            </div>
          </div>
        )}
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
        {resource.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 flex-grow">
        {displayDescription}
        {shouldTruncate && (
          <button
            onClick={() => setShowFullDescription(!showFullDescription)}
            className="text-indigo-600 hover:text-indigo-800 ml-1 font-medium"
          >
            {showFullDescription ? 'Show less' : 'Read more'}
          </button>
        )}
      </p>

      {/* Emotion Tags */}
      {resource.emotion && resource.emotion.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {resource.emotion.slice(0, 3).map((emotion, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-md capitalize"
            >
              {emotion}
            </span>
          ))}
          {resource.emotion.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
              +{resource.emotion.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span>{resource.views || 0} views</span>
        </div>
        {resource.helpfulBy && resource.helpfulBy.length > 0 && (
          <div className="flex items-center gap-1">
            <span>👍</span>
            <span>{resource.helpfulBy.length} helpful</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleViewResource}
          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
        >
          View Resource
        </button>
        <button
          onClick={() => onMarkHelpful(resource._id)}
          disabled={isHelpful}
          className={`px-4 py-2 rounded-lg transition-colors font-medium text-sm ${
            isHelpful
              ? 'bg-green-100 text-green-800 cursor-not-allowed'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          title={isHelpful ? 'Already marked as helpful' : 'Mark as helpful'}
        >
          {isHelpful ? (
            <span className="flex items-center gap-1">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
              </svg>
              Helpful
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
              </svg>
              Helpful?
            </span>
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default ResourceCard;
