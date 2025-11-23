/**
 * Admin Analytics Dashboard - Phase 3
 * Comprehensive analytics visualization for admins
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import EmotionTrendChart from '../components/Charts/EmotionTrendChart';
import SentimentHeatmap from '../components/Charts/SentimentHeatmap';
import UserActivityChart from '../components/Charts/UserActivityChart';
import CounsellingMetricsCard from '../components/Charts/CounsellingMetricsCard';
import MoodDistributionChart from '../components/Charts/MoodDistributionChart';
import ResourceEngagementTable from '../components/Charts/ResourceEngagementTable';
import UserGrowthChart from '../components/Charts/UserGrowthChart';
import AIUsageStats from '../components/Charts/AIUsageStats';

const AdminAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState(30); // days
  const [analyticsData, setAnalyticsData] = useState({
    emotionTrends: [],
    activeUsers: [],
    counsellingMetrics: null,
    sentimentHeatmap: [],
    resourceEngagement: null,
    moodDistribution: [],
    userGrowth: [],
    aiUsage: null,
  });

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      // Fetch all analytics in parallel
      const [
        emotionTrendsRes,
        activeUsersRes,
        counsellingMetricsRes,
        sentimentHeatmapRes,
        resourceEngagementRes,
        moodDistributionRes,
        userGrowthRes,
        aiUsageRes,
      ] = await Promise.all([
        axios.get(`/api/admin/insights/emotion-trends?days=${dateRange}`, config),
        axios.get('/api/admin/insights/active-users?limit=10', config),
        axios.get('/api/admin/insights/counselling-metrics', config),
        axios.get('/api/admin/insights/sentiment-heatmap', config),
        axios.get('/api/admin/insights/resource-engagement', config),
        axios.get('/api/admin/insights/mood-distribution', config),
        axios.get(`/api/admin/insights/user-growth?days=${dateRange}`, config),
        axios.get('/api/admin/insights/ai-usage', config),
      ]);

      setAnalyticsData({
        emotionTrends: emotionTrendsRes.data.data || [],
        activeUsers: activeUsersRes.data.data || [],
        counsellingMetrics: counsellingMetricsRes.data.data || null,
        sentimentHeatmap: sentimentHeatmapRes.data.data || [],
        resourceEngagement: resourceEngagementRes.data.data || null,
        moodDistribution: moodDistributionRes.data.data || [],
        userGrowth: userGrowthRes.data.data || [],
        aiUsage: aiUsageRes.data.data || null,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(analyticsData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `mindease-analytics-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600">Comprehensive insights into platform usage and user wellbeing</p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Time Range:</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last year</option>
          </select>
          <button
            onClick={fetchAnalytics}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Refresh
          </button>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export Data
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emotion Trends */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow-md p-6 lg:col-span-2"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Emotion Trends Over Time</h2>
          <EmotionTrendChart data={analyticsData.emotionTrends} />
        </motion.div>

        {/* User Growth */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">User Growth</h2>
          <UserGrowthChart data={analyticsData.userGrowth} />
        </motion.div>

        {/* Mood Distribution */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Mood Distribution</h2>
          <MoodDistributionChart data={analyticsData.moodDistribution} />
        </motion.div>

        {/* Counselling Metrics */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Counselling Metrics</h2>
          <CounsellingMetricsCard data={analyticsData.counsellingMetrics} />
        </motion.div>

        {/* AI Usage Stats */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">AI Service Usage</h2>
          <AIUsageStats data={analyticsData.aiUsage} />
        </motion.div>

        {/* Sentiment Heatmap */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-lg shadow-md p-6 lg:col-span-2"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Sentiment Heatmap (24h)</h2>
          <SentimentHeatmap data={analyticsData.sentimentHeatmap} />
        </motion.div>

        {/* Active Users */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Most Active Users</h2>
          <UserActivityChart data={analyticsData.activeUsers} />
        </motion.div>

        {/* Resource Engagement */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Resource Engagement</h2>
          <ResourceEngagementTable data={analyticsData.resourceEngagement} />
        </motion.div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>Last updated: {new Date().toLocaleString()}</p>
        <p className="mt-1">All data is anonymized and aggregated for privacy protection</p>
      </div>
    </motion.div>
  );
};

export default AdminAnalytics;
