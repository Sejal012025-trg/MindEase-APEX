import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  MessageCircle, ThumbsUp, Eye, Clock, TrendingUp, 
  Search, Filter, Plus, User, Users 
} from 'lucide-react';
import io from 'socket.io-client';

const ForumHome = () => {
  const [posts, setPosts] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onlineCount, setOnlineCount] = useState(0);
  const [filters, setFilters] = useState({
    category: '',
    emotion: '',
    sortBy: 'recent',
    search: ''
  });

  const socketRef = useRef(null);

  const categories = [
    'All',
    'Academic Stress',
    'Relationships',
    'Mental Health',
    'Career & Future',
    'Family Issues',
    'Self-improvement',
    'Success Stories',
    'General Support'
  ];

  const emotions = [
    'All',
    'anxiety',
    'stress',
    'depression',
    'happiness',
    'sadness',
    'loneliness',
    'gratitude',
    'hope'
  ];

  useEffect(() => {
    // Initialize Socket.io connection
    const token = localStorage.getItem('token');
    socketRef.current = io('http://localhost:5000', {
      auth: { token }
    });

    // Join forum room
    socketRef.current.emit('forum:join');

    // Listen for real-time events
    socketRef.current.on('forum:new-post', (data) => {
      console.log('New post received:', data);
      setPosts(prevPosts => [data.post, ...prevPosts]);
    });

    socketRef.current.on('forum:post-updated', (data) => {
      setPosts(prevPosts => 
        prevPosts.map(post => post._id === data.post._id ? data.post : post)
      );
    });

    socketRef.current.on('forum:post-deleted', (data) => {
      setPosts(prevPosts => prevPosts.filter(post => post._id !== data.postId));
    });

    socketRef.current.on('forum:online-count', (data) => {
      setOnlineCount(data.count);
    });

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.emit('forum:leave');
        socketRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    fetchPosts();
    fetchTrendingPosts();
  }, [filters]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.category && filters.category !== 'All') 
        queryParams.append('category', filters.category);
      if (filters.emotion && filters.emotion !== 'All') 
        queryParams.append('emotionTag', filters.emotion);
      queryParams.append('sortBy', filters.sortBy);

      const response = await fetch(`http://localhost:5000/api/forum/posts?${queryParams}`);
      const data = await response.json();
      
      if (data.success) {
        let filtered = data.posts;
        if (filters.search) {
          filtered = filtered.filter(post => 
            post.title.toLowerCase().includes(filters.search.toLowerCase()) ||
            post.content.toLowerCase().includes(filters.search.toLowerCase())
          );
        }
        setPosts(filtered);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingPosts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/forum/posts/trending?limit=5');
      const data = await response.json();
      if (data.success) {
        setTrendingPosts(data.posts);
      }
    } catch (error) {
      console.error('Error fetching trending posts:', error);
    }
  };

  const getRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const PostCard = ({ post }) => (
    <Link
      to={`/forum/post/${post._id}`}
      className="block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {post.isAnonymous ? (
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
              <User className="w-5 h-5 text-gray-500" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <span className="text-indigo-600 font-medium">
                {post.authorId?.name?.[0] || 'U'}
              </span>
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900">
              {post.isAnonymous ? 'Anonymous' : post.authorId?.name || 'User'}
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock className="w-3 h-3" />
              {getRelativeTime(post.createdAt)}
            </div>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
          {post.category}
        </span>
      </div>

      {/* Content */}
      <h3 className="text-lg font-bold text-gray-900 mb-2">{post.title}</h3>
      <p className="text-gray-600 line-clamp-2 mb-4">{post.content}</p>

      {/* Emotion Tags */}
      {post.emotionTag && post.emotionTag.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.emotionTag.slice(0, 3).map((emotion, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
            >
              {emotion}
            </span>
          ))}
        </div>
      )}

      {/* Engagement Stats */}
      <div className="flex items-center gap-6 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <ThumbsUp className="w-4 h-4" />
          <span>{post.upvotes}</span>
        </div>
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4" />
          <span>{post.replyCount}</span>
        </div>
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4" />
          <span>{post.views}</span>
        </div>
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Community Forum</h1>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>{onlineCount || 0} online</span>
              </div>
              <span>•</span>
              <span>Connect, share, and support each other</span>
            </div>
          </div>
          <Link
            to="/forum/new"
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New Post
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat === 'All' ? '' : cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emotion
                  </label>
                  <select
                    value={filters.emotion}
                    onChange={(e) => setFilters({ ...filters, emotion: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {emotions.map(emo => (
                      <option key={emo} value={emo === 'All' ? '' : emo}>
                        {emo.charAt(0).toUpperCase() + emo.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search posts..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="recent">Recent</option>
                  <option value="trending">Trending</option>
                  <option value="popular">Popular</option>
                </select>
              </div>
            </div>

            {/* Posts */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading posts...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-white rounded-lg p-12 text-center">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No posts found</h3>
                <p className="text-gray-500 mb-4">Be the first to start a conversation!</p>
                <Link
                  to="/forum/new"
                  className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Create Post
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map(post => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Trending Posts */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                <h2 className="font-bold text-gray-900">Trending Topics</h2>
              </div>
              <div className="space-y-3">
                {trendingPosts.map((post, idx) => (
                  <Link
                    key={post._id}
                    to={`/forum/post/${post._id}`}
                    className="block p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-lg font-bold text-indigo-600">#{idx + 1}</span>
                      <div className="flex-1">
                        <p className="font-medium text-sm text-gray-900 line-clamp-2">
                          {post.title}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="w-3 h-3" />
                            {post.upvotes}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="w-3 h-3" />
                            {post.replyCount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Community Guidelines */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6">
              <h3 className="font-bold text-gray-900 mb-3">Community Guidelines</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Be respectful and supportive</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Share your experiences authentically</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Protect privacy (yours and others')</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600">✗</span>
                  <span>No harassment or hate speech</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForumHome;
