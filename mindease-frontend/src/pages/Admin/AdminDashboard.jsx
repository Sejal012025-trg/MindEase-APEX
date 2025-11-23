import React, { useState, useEffect } from 'react';
import { 
  Users, Calendar, MessageSquare, TrendingUp, Activity,
  AlertCircle, Award, Clock, ChevronDown
} from 'lucide-react';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week'); // week, month, year, all
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/analytics?timeRange=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const StatCard = ({ icon: Icon, title, value, subtitle, color = 'indigo', trend }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg bg-${color}-100 flex items-center justify-center`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm font-medium ${
            trend > 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            <TrendingUp className={`w-4 h-4 ${trend < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-1">{value}</h3>
      <p className="text-sm text-gray-600">{title}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );

  const EmotionDistributionChart = ({ data }) => {
    const emotions = data || {
      happy: 20,
      sad: 15,
      anxious: 25,
      stressed: 18,
      calm: 12,
      angry: 10
    };

    const total = Object.values(emotions).reduce((sum, val) => sum + val, 0);
    
    const emotionColors = {
      happy: 'bg-yellow-400',
      sad: 'bg-blue-400',
      anxious: 'bg-purple-400',
      stressed: 'bg-red-400',
      calm: 'bg-green-400',
      angry: 'bg-orange-400'
    };

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Emotion Distribution</h3>
        
        {/* Bar Chart */}
        <div className="space-y-3 mb-6">
          {Object.entries(emotions).map(([emotion, count]) => {
            const percentage = ((count / total) * 100).toFixed(1);
            return (
              <div key={emotion}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 capitalize">{emotion}</span>
                  <span className="text-gray-600">{count} ({percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`${emotionColors[emotion]} h-3 rounded-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-200">
          {Object.entries(emotions).map(([emotion, count]) => (
            <div key={emotion} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${emotionColors[emotion]}`} />
              <span className="text-xs text-gray-600 capitalize">{emotion}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const AppointmentMetrics = ({ data }) => {
    const metrics = data || {
      total: 150,
      completed: 120,
      cancelled: 15,
      scheduled: 15,
      completionRate: 80
    };

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Appointment Metrics</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl font-bold text-green-600">{metrics.completed}</div>
            <div className="text-sm text-gray-600 mt-1">Completed</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600">{metrics.scheduled}</div>
            <div className="text-sm text-gray-600 mt-1">Scheduled</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-3xl font-bold text-red-600">{metrics.cancelled}</div>
            <div className="text-sm text-gray-600 mt-1">Cancelled</div>
          </div>
          <div className="text-center p-4 bg-indigo-50 rounded-lg">
            <div className="text-3xl font-bold text-indigo-600">{metrics.completionRate}%</div>
            <div className="text-sm text-gray-600 mt-1">Completion Rate</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-2">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium text-gray-700">Overall Progress</span>
            <span className="text-gray-600">{metrics.total} total</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div className="flex h-full">
              <div
                className="bg-green-500"
                style={{ width: `${(metrics.completed / metrics.total) * 100}%` }}
                title="Completed"
              />
              <div
                className="bg-blue-500"
                style={{ width: `${(metrics.scheduled / metrics.total) * 100}%` }}
                title="Scheduled"
              />
              <div
                className="bg-red-500"
                style={{ width: `${(metrics.cancelled / metrics.total) * 100}%` }}
                title="Cancelled"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const TopCounselors = ({ data }) => {
    const counselors = data || [
      { id: 1, name: 'Dr. Sarah Johnson', rating: 4.9, sessions: 45, specialization: 'Anxiety & Depression' },
      { id: 2, name: 'Dr. Michael Chen', rating: 4.8, sessions: 42, specialization: 'Academic Stress' },
      { id: 3, name: 'Dr. Emily Rodriguez', rating: 4.7, sessions: 38, specialization: 'Relationships' },
      { id: 4, name: 'Dr. James Wilson', rating: 4.6, sessions: 35, specialization: 'Self-Care' },
      { id: 5, name: 'Dr. Lisa Anderson', rating: 4.5, sessions: 32, specialization: 'Trauma' }
    ];

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Top Counselors</h3>
        <div className="space-y-4">
          {counselors.map((counselor, index) => (
            <div key={counselor.id} className="flex items-center gap-4 pb-4 border-b border-gray-200 last:border-0">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 font-bold">
                {index + 1}
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{counselor.name}</h4>
                <p className="text-sm text-gray-600">{counselor.specialization}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-yellow-500 mb-1">
                  <Award className="w-4 h-4 fill-current" />
                  <span className="font-medium text-gray-900">{counselor.rating}</span>
                </div>
                <p className="text-xs text-gray-600">{counselor.sessions} sessions</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const ForumActivity = ({ data }) => {
    const activity = data || {
      totalPosts: 320,
      totalReplies: 1250,
      activeUsers: 85,
      avgResponseTime: '2.5 hours',
      topCategories: [
        { name: 'Academic Stress', count: 85 },
        { name: 'Anxiety', count: 72 },
        { name: 'Relationships', count: 58 },
        { name: 'Depression', count: 45 },
        { name: 'Self Care', count: 40 }
      ]
    };

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Forum Activity</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{activity.totalPosts}</div>
            <div className="text-sm text-gray-600 mt-1">Total Posts</div>
          </div>
          <div className="p-4 bg-pink-50 rounded-lg">
            <div className="text-2xl font-bold text-pink-600">{activity.totalReplies}</div>
            <div className="text-sm text-gray-600 mt-1">Total Replies</div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{activity.activeUsers}</div>
            <div className="text-sm text-gray-600 mt-1">Active Users</div>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{activity.avgResponseTime}</div>
            <div className="text-sm text-gray-600 mt-1">Avg Response</div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <h4 className="font-medium text-gray-900 mb-3">Top Categories</h4>
          <div className="space-y-2">
            {activity.topCategories.map((category, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{category.name}</span>
                <span className="text-sm font-medium text-gray-900">{category.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const RecentAlerts = () => {
    const alerts = [
      { id: 1, type: 'warning', message: 'High anxiety reports this week (+15%)', time: '2 hours ago' },
      { id: 2, type: 'info', message: 'New counselor Dr. Smith onboarded', time: '5 hours ago' },
      { id: 3, type: 'success', message: 'Forum engagement up 20%', time: '1 day ago' },
      { id: 4, type: 'warning', message: '5 appointments need rescheduling', time: '2 days ago' }
    ];

    const alertColors = {
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      info: 'bg-blue-50 border-blue-200 text-blue-800',
      success: 'bg-green-50 border-green-200 text-green-800',
      error: 'bg-red-50 border-red-200 text-red-800'
    };

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Alerts</h3>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className={`p-4 rounded-lg border ${alertColors[alert.type]}`}>
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{alert.message}</p>
                  <p className="text-xs opacity-75 mt-1">{alert.time}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">Monitor and manage APEX platform</p>
          </div>
          
          {/* Time Range Filter */}
          <div className="relative">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="year">Last Year</option>
              <option value="all">All Time</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={Users}
            title="Total Users"
            value={analytics?.totalUsers || "1,234"}
            subtitle="Active this month"
            color="indigo"
            trend={12}
          />
          <StatCard
            icon={Calendar}
            title="Appointments"
            value={analytics?.totalAppointments || "567"}
            subtitle="This period"
            color="green"
            trend={8}
          />
          <StatCard
            icon={MessageSquare}
            title="Forum Posts"
            value={analytics?.totalPosts || "890"}
            subtitle="New this week"
            color="purple"
            trend={15}
          />
          <StatCard
            icon={Activity}
            title="AI Interactions"
            value={analytics?.totalChats || "2,345"}
            subtitle="Chat sessions"
            color="pink"
            trend={20}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <EmotionDistributionChart data={analytics?.emotionDistribution} />
          <AppointmentMetrics data={analytics?.appointmentMetrics} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <ForumActivity data={analytics?.forumActivity} />
          </div>
          <RecentAlerts />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <TopCounselors data={analytics?.topCounselors} />
          
          {/* System Health */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">System Health</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">API Response Time</span>
                  <span className="text-sm text-green-600 font-medium">Fast (120ms)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }} />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Database Load</span>
                  <span className="text-sm text-yellow-600 font-medium">Moderate (62%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '62%' }} />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">AI Service Uptime</span>
                  <span className="text-sm text-green-600 font-medium">Excellent (99.9%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '99.9%' }} />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Socket Connections</span>
                  <span className="text-sm text-green-600 font-medium">Stable (45 active)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
