import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Area,
  AreaChart
} from 'recharts';
import { Calendar, TrendingUp, Heart, Brain, BarChart3, Download } from 'lucide-react';

const COLORS = {
  joy: '#FFD700',
  sadness: '#4682B4',
  anger: '#DC143C',
  fear: '#9370DB',
  surprise: '#FF6347',
  disgust: '#32CD32',
  neutral: '#D3D3D3'
};

// Main Dashboard Component
const MentalHealthDashboard = ({ userId = "default_user" }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [timelineData, setTimelineData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState(7);

  useEffect(() => {
    fetchDashboardData();
  }, [userId, selectedPeriod]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch summary data
      const summaryResponse = await fetch(`http://localhost:8003/api/analytics/summary/${userId}?days=${selectedPeriod}`);
      const summaryResult = await summaryResponse.json();
      
      // Fetch timeline data
      const timelineResponse = await fetch(`http://localhost:8003/api/analytics/timeline/${userId}?days=${selectedPeriod}`);
      const timelineResult = await timelineResponse.json();
      
      // Fetch weekly data
      const weeklyResponse = await fetch(`http://localhost:8003/api/analytics/weekly/${userId}?weeks=4`);
      const weeklyResult = await weeklyResponse.json();
      
      // Fetch insights
      const insightsResponse = await fetch(`http://localhost:8003/api/analytics/insights/${userId}?days=${selectedPeriod}`);
      const insightsResult = await insightsResponse.json();
      
      if (summaryResult.success) setDashboardData(summaryResult.data);
      if (timelineResult.success) setTimelineData(timelineResult.timeline);
      if (weeklyResult.success) setWeeklyData(weeklyResult.weekly_data);
      if (insightsResult.success) setInsights(insightsResult.insights);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await fetch(`http://localhost:8003/api/export/${userId}?days=${selectedPeriod}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `emotion_data_${userId}_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Brain className="mr-3 text-blue-600" />
            Mental Health Progress Dashboard
          </h1>
          <div className="flex items-center space-x-4">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(Number(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </select>
            <button
              onClick={exportData}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </button>
          </div>
        </div>
        
        <div className="text-gray-600">
          Track your emotional wellness journey and identify patterns in your mental health.
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Sessions"
          value={dashboardData?.total_sessions || 0}
          icon={<Calendar className="w-6 h-6" />}
          color="blue"
        />
        <StatsCard
          title="Stress Index"
          value={`${dashboardData?.stress_index || 0}%`}
          icon={<Heart className="w-6 h-6" />}
          color={dashboardData?.stress_index > 50 ? "red" : "green"}
          trend={dashboardData?.trend}
        />
        <StatsCard
          title="Avg Confidence"
          value={`${dashboardData?.average_confidence || 0}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="purple"
        />
        <StatsCard
          title="Improvement"
          value={`${dashboardData?.improvement || 0}%`}
          icon={<BarChart3 className="w-6 h-6" />}
          color={dashboardData?.improvement > 0 ? "green" : "gray"}
          trend={dashboardData?.improvement > 0 ? "improving" : "stable"}
        />
      </div>

      {/* Insights Section */}
      {insights.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Personal Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight, index) => (
              <InsightCard key={index} insight={insight} />
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* Emotion Distribution */}
        <ChartCard title="Emotion Distribution">
          {dashboardData?.emotions && Object.keys(dashboardData.emotions).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={Object.entries(dashboardData.emotions).map(([emotion, count]) => ({
                    name: emotion,
                    value: count,
                    color: COLORS[emotion] || '#808080'
                  }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                >
                  {Object.entries(dashboardData.emotions).map(([emotion], index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[emotion] || '#808080'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-300px text-gray-500">
              No emotion data available
            </div>
          )}
        </ChartCard>

        {/* Stress Index Timeline */}
        <ChartCard title="Stress Index Over Time">
          {timelineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(date) => new Date(date).toLocaleDateString()}
                />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  labelFormatter={(date) => new Date(date).toLocaleDateString()}
                  formatter={(value) => [`${value}%`, 'Stress Index']}
                />
                <Area 
                  type="monotone" 
                  dataKey="stress_index" 
                  stroke="#FF6B6B" 
                  fill="#FF6B6B" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-300px text-gray-500">
              No timeline data available
            </div>
          )}
        </ChartCard>

        {/* Confidence Levels */}
        <ChartCard title="Confidence Levels">
          {timelineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(date) => new Date(date).toLocaleDateString()}
                />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  labelFormatter={(date) => new Date(date).toLocaleDateString()}
                  formatter={(value) => [`${value}%`, 'Confidence']}
                />
                <Line 
                  type="monotone" 
                  dataKey="avg_confidence" 
                  stroke="#4ECDC4" 
                  strokeWidth={3}
                  dot={{ fill: '#4ECDC4', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-300px text-gray-500">
              No confidence data available
            </div>
          )}
        </ChartCard>

        {/* Weekly Progress */}
        <ChartCard title="Weekly Progress">
          {weeklyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week_number" tickFormatter={(week) => `Week ${week}`} />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  formatter={(value, name) => [
                    `${value}%`, 
                    name === 'stress_index' ? 'Stress Index' : 'Confidence'
                  ]}
                />
                <Bar dataKey="stress_index" fill="#FF9999" name="stress_index" />
                <Bar dataKey="avg_confidence" fill="#99CCFF" name="avg_confidence" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-300px text-gray-500">
              No weekly data available
            </div>
          )}
        </ChartCard>

      </div>

      {/* Emotion Tracker Table */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Emotion History</h2>
        <EmotionTable timelineData={timelineData.slice(-7)} />
      </div>

    </div>
  );
};

// Stats Card Component
const StatsCard = ({ title, value, icon, color, trend }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    gray: 'bg-gray-50 text-gray-600 border-gray-200'
  };

  const getTrendIcon = () => {
    if (trend === 'improving') return '📈';
    if (trend === 'declining') return '📉';
    return '➡️';
  };

  return (
    <div className={`p-6 rounded-lg border-2 ${colorClasses[color] || colorClasses.gray}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className="flex items-center mt-1">
              <span className="text-sm">{getTrendIcon()}</span>
              <span className="text-sm text-gray-600 ml-1">{trend}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color] || colorClasses.gray}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// Chart Card Component
const ChartCard = ({ title, children }) => (
  <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
    {children}
  </div>
);

// Insight Card Component
const InsightCard = ({ insight }) => {
  const typeColors = {
    positive: 'border-green-200 bg-green-50',
    concern: 'border-red-200 bg-red-50',
    neutral: 'border-blue-200 bg-blue-50',
    insight: 'border-purple-200 bg-purple-50'
  };

  return (
    <div className={`p-4 rounded-lg border-2 ${typeColors[insight.type] || typeColors.neutral}`}>
      <div className="flex items-start space-x-3">
        <span className="text-2xl">{insight.icon}</span>
        <div>
          <p className="text-sm font-medium text-gray-800">{insight.message}</p>
          <span className="text-xs text-gray-500 capitalize">{insight.category}</span>
        </div>
      </div>
    </div>
  );
};

// Emotion Table Component
const EmotionTable = ({ timelineData }) => (
  <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Dominant Emotion
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Confidence
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Stress Index
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Messages
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {timelineData.map((day, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {new Date(day.date).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span 
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  style={{ 
                    backgroundColor: COLORS[day.dominant_emotion] || '#D3D3D3',
                    color: 'white'
                  }}
                >
                  {day.dominant_emotion}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {day.avg_confidence}%
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="h-2 rounded-full bg-red-400"
                      style={{ width: `${Math.min(day.stress_index, 100)}%` }}
                    ></div>
                  </div>
                  <span>{day.stress_index}%</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {day.total_messages}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default MentalHealthDashboard;