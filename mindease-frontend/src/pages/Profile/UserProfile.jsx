import React, { useEffect, useState } from 'react';
import { 
  User, Camera, MapPin, Calendar, Award, TrendingUp, 
  Edit2, Save, X, Upload, Heart, MessageCircle, 
  FileText, Video, Activity, Zap, Target, Star
} from 'lucide-react';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    location: ''
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/users/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setStats(data.stats);
        setFormData({
          name: data.user.name,
          bio: data.user.bio || '',
          location: data.user.location || ''
        });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await fetch('http://localhost:5000/api/users/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setUser({ ...user, avatar: data.avatarUrl });
      } else {
        alert('Failed to upload image');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/users/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const getBadgeIcon = (badgeId) => {
    const icons = {
      'first-journal': FileText,
      'journal-master': FileText,
      'first-post': MessageCircle,
      'community-leader': Heart,
      'first-appointment': Video,
      'wellness-warrior': Activity,
      'week-streak': Zap,
      'month-streak': Target,
      'helpful-member': Star
    };
    return icons[badgeId] || Award;
  };

  const allBadges = [
    {
      id: 'first-journal',
      name: 'First Entry',
      description: 'Created your first journal entry',
      icon: 'FileText',
      requirement: 'Write 1 journal entry'
    },
    {
      id: 'journal-master',
      name: 'Journal Master',
      description: 'Written 50 journal entries',
      icon: 'FileText',
      requirement: 'Write 50 journal entries'
    },
    {
      id: 'first-post',
      name: 'Community Voice',
      description: 'Made your first forum post',
      icon: 'MessageCircle',
      requirement: 'Create 1 forum post'
    },
    {
      id: 'community-leader',
      name: 'Community Leader',
      description: 'Received 100 upvotes on your posts',
      icon: 'Heart',
      requirement: 'Get 100 upvotes'
    },
    {
      id: 'first-appointment',
      name: 'Taking Action',
      description: 'Completed your first counseling session',
      icon: 'Video',
      requirement: 'Complete 1 appointment'
    },
    {
      id: 'wellness-warrior',
      name: 'Wellness Warrior',
      description: 'Completed 20 breathing exercises',
      icon: 'Activity',
      requirement: 'Complete 20 breathing exercises'
    },
    {
      id: 'week-streak',
      name: 'Week Warrior',
      description: 'Maintained a 7-day activity streak',
      icon: 'Zap',
      requirement: 'Stay active for 7 days'
    },
    {
      id: 'month-streak',
      name: 'Month Champion',
      description: 'Maintained a 30-day activity streak',
      icon: 'Target',
      requirement: 'Stay active for 30 days'
    },
    {
      id: 'helpful-member',
      name: 'Helpful Member',
      description: 'Received 50 upvotes on replies',
      icon: 'Star',
      requirement: 'Get 50 upvotes on replies'
    }
  ];

  const earnedBadgeIds = user?.badges?.map(b => b.id) || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
        <div className="h-32 bg-gradient-to-r from-indigo-600 to-purple-600"></div>
        
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-16 mb-4">
            <div className="flex items-end gap-4">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-200 overflow-hidden">
                  {user?.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
                      <User className="w-16 h-16 text-white" />
                    </div>
                  )}
                </div>
                
                <label className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                  {uploading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <Camera className="w-5 h-5 text-white" />
                  )}
                </label>
              </div>

              {/* User Info */}
              <div className="mb-2">
                <h1 className="text-2xl font-bold text-gray-800">{user?.name}</h1>
                <p className="text-gray-600 flex items-center gap-1 mt-1">
                  <Calendar className="w-4 h-4" />
                  Joined {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Edit Button */}
            <button
              onClick={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              {isEditing ? (
                <>
                  <Save className="w-4 h-4" />
                  Save Profile
                </>
              ) : (
                <>
                  <Edit2 className="w-4 h-4" />
                  Edit Profile
                </>
              )}
            </button>
          </div>

          {/* Bio and Location */}
          <div className="space-y-3">
            {isEditing ? (
              <>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={3}
                  maxLength={500}
                />
                <p className="text-sm text-gray-500 text-right">
                  {formData.bio.length}/500 characters
                </p>
                
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Your location"
                  className="w-full p-3 border rounded-lg"
                  maxLength={100}
                />
              </>
            ) : (
              <>
                {user?.bio && (
                  <p className="text-gray-700">{user.bio}</p>
                )}
                {user?.location && (
                  <p className="text-gray-600 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {user.location}
                  </p>
                )}
              </>
            )}
          </div>

          {isEditing && (
            <button
              onClick={() => {
                setIsEditing(false);
                setFormData({
                  name: user.name,
                  bio: user.bio || '',
                  location: user.location || ''
                });
              }}
              className="mt-3 flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Activity Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Journal Entries', value: stats?.journalEntries || 0, icon: FileText, color: 'text-blue-600' },
          { label: 'Forum Posts', value: stats?.forumPosts || 0, icon: MessageCircle, color: 'text-green-600' },
          { label: 'Appointments', value: stats?.appointments || 0, icon: Video, color: 'text-purple-600' },
          { label: 'Days Active', value: stats?.daysActive || 0, icon: Calendar, color: 'text-orange-600' }
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white p-4 rounded-lg shadow-md">
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-5 h-5 ${stat.color}`} />
                <span className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </span>
              </div>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Streak Info */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-6 rounded-lg shadow-md mb-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-1">Current Streak</h3>
            <p className="text-3xl font-bold">{user?.stats?.streak?.current || 0} days 🔥</p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-90">Longest Streak</p>
            <p className="text-2xl font-bold">{user?.stats?.streak?.longest || 0} days</p>
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Award className="w-6 h-6 text-yellow-500" />
          Badges & Achievements
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {allBadges.map((badge) => {
            const isEarned = earnedBadgeIds.includes(badge.id);
            const Icon = getBadgeIcon(badge.id);

            return (
              <div
                key={badge.id}
                className={`p-4 rounded-lg border-2 transition ${
                  isEarned
                    ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-400'
                    : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${isEarned ? 'bg-yellow-400' : 'bg-gray-300'}`}>
                    <Icon className={`w-6 h-6 ${isEarned ? 'text-white' : 'text-gray-500'}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-semibold ${isEarned ? 'text-gray-800' : 'text-gray-500'}`}>
                      {badge.name}
                    </h3>
                    <p className="text-xs text-gray-600 mt-1">
                      {badge.description}
                    </p>
                    {!isEarned && (
                      <p className="text-xs text-gray-500 mt-2 italic">
                        {badge.requirement}
                      </p>
                    )}
                  </div>
                  {isEarned && (
                    <div className="text-yellow-500">
                      <Star className="w-5 h-5 fill-current" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            <span className="font-semibold text-indigo-600">{earnedBadgeIds.length}</span> of {allBadges.length} badges earned
          </p>
          <div className="mt-2 bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{ width: `${(earnedBadgeIds.length / allBadges.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
