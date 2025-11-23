/**
 * Resources Page - Mental Health Resources Hub
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import resourceService from '../services/resourceService';
import { FaBook, FaHeart, FaFilter, FaSearch, FaClock, FaExternalLinkAlt } from 'react-icons/fa';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedEmotion, setSelectedEmotion] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const navigate = useNavigate();

  // Mental Health Categories
  const categories = [
    'all', 'anxiety-stress', 'depression-mood', 'academic-pressure', 
    'sleep-wellness', 'mindfulness-meditation', 'breathing-exercises', 
    'self-care', 'social-anxiety', 'time-management'
  ];
  
  const categoryLabels = {
    'all': 'All Resources',
    'anxiety-stress': 'Anxiety & Stress',
    'depression-mood': 'Depression & Mood',
    'academic-pressure': 'Academic Pressure',
    'sleep-wellness': 'Sleep & Wellness',
    'mindfulness-meditation': 'Mindfulness & Meditation',
    'breathing-exercises': 'Breathing Exercises',
    'self-care': 'Self-Care',
    'social-anxiety': 'Social Anxiety',
    'time-management': 'Time Management'
  };
  
  const emotions = ['all', 'anxiety', 'sadness', 'anger', 'fear', 'joy', 'neutral', 'stress', 'nervousness', 'optimism'];

  useEffect(() => {
    // Using demo data instead of API call for better user experience
    const demoResources = [
      // Articles
      {
        _id: '1',
        title: '5 Minute Anxiety Relief Techniques',
        description: 'Quick and effective techniques to manage anxiety when you only have a few minutes. Learn breathing exercises, grounding techniques, and mindfulness strategies.',
        category: 'article',
        emotionTag: ['anxiety', 'stress', 'nervousness'],
        readTime: 5,
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop',
        link: 'https://www.healthline.com/health/mental-health/anxiety-relief'
      },
      {
        _id: '2',
        title: 'Understanding Depression: A Student Guide',
        description: 'A comprehensive guide to understanding depression, recognizing symptoms, and finding support resources specifically tailored for college students.',
        category: 'article',
        emotionTag: ['sadness', 'depression', 'disappointment'],
        readTime: 8,
        imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=250&fit=crop',
        link: 'https://www.nimh.nih.gov/health/topics/depression'
      },
      {
        _id: '3',
        title: 'Study Stress and Academic Pressure Management',
        description: 'Effective strategies to manage exam anxiety, time management techniques, and how to maintain balance during demanding academic periods.',
        category: 'article',
        emotionTag: ['stress', 'anxiety', 'academic'],
        readTime: 12,
        imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=250&fit=crop',
        link: 'https://www.psychologytoday.com/us/blog/the-academic-life'
      },
      {
        _id: '4',
        title: 'Sleep Hygiene for Better Mental Health',
        description: 'Discover the connection between sleep and mental wellness. Learn practical tips for improving sleep quality and establishing healthy bedtime routines.',
        category: 'article',
        emotionTag: ['sleep', 'wellness', 'self-care'],
        readTime: 6,
        imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=400&h=250&fit=crop',
        link: 'https://www.sleepfoundation.org/mental-health'
      },
      {
        _id: '5',
        title: 'Building Resilience: Bouncing Back from Setbacks',
        description: 'Learn how to develop emotional resilience, cope with failure, and build mental strength to handle life\'s challenges more effectively.',
        category: 'article',
        emotionTag: ['optimism', 'resilience', 'growth'],
        readTime: 10,
        imageUrl: 'https://images.unsplash.com/photo-1552774540-25e7cd24be1f?w=400&h=250&fit=crop',
        link: 'https://www.apa.org/topics/resilience'
      },
      
      // Videos
      {
        _id: '6',
        title: '10-Minute Guided Meditation for Beginners',
        description: 'A gentle introduction to meditation practice. Perfect for students new to mindfulness who want to start with short, manageable sessions.',
        category: 'video',
        emotionTag: ['meditation', 'mindfulness', 'calm'],
        readTime: 10,
        imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=250&fit=crop',
        link: 'https://www.youtube.com/watch?v=ZToicYcHIOU'
      },
      {
        _id: '7',
        title: 'Progressive Muscle Relaxation Technique',
        description: 'Learn this evidence-based relaxation technique that helps reduce physical tension and mental stress. Ideal for pre-exam anxiety.',
        category: 'video',
        emotionTag: ['relaxation', 'stress', 'physical'],
        readTime: 15,
        imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=250&fit=crop',
        link: 'https://www.youtube.com/watch?v=86HUcX8ZtAk'
      },
      {
        _id: '8',
        title: 'Breathing Exercises for Panic Attacks',
        description: 'Learn the 4-7-8 breathing technique and box breathing methods to manage panic attacks and acute anxiety episodes effectively.',
        category: 'video',
        emotionTag: ['panic', 'breathing', 'emergency'],
        readTime: 8,
        imageUrl: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=400&h=250&fit=crop',
        link: 'https://www.youtube.com/watch?v=tEmt1Znux58'
      },
      {
        _id: '9',
        title: 'Social Anxiety: Confidence Building Exercises',
        description: 'Practical exercises and role-playing scenarios to build confidence in social situations and overcome social anxiety.',
        category: 'video',
        emotionTag: ['social anxiety', 'confidence', 'communication'],
        readTime: 20,
        imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=250&fit=crop',
        link: 'https://www.youtube.com/watch?v=o268qbb_0BM'
      },
      {
        _id: '10',
        title: 'Time Management for Students with ADHD',
        description: 'Specialized time management strategies, organization tips, and productivity hacks designed specifically for students with ADHD.',
        category: 'video',
        emotionTag: ['focus', 'productivity', 'organization'],
        readTime: 18,
        imageUrl: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&h=250&fit=crop',
        link: 'https://www.youtube.com/watch?v=cx13a2-unjE'
      },

      // Audio Resources
      {
        _id: '11',
        title: 'Nature Sounds for Study Focus',
        description: 'Calming nature sounds including forest ambiance, rain, and ocean waves to help improve concentration during study sessions.',
        category: 'audio',
        emotionTag: ['focus', 'calm', 'productivity'],
        readTime: 60,
        imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=250&fit=crop',
        link: 'https://open.spotify.com/playlist/37i9dQZF1DX0SM0LYsmbMT'
      },
      {
        _id: '12',
        title: 'Sleep Stories: Guided Sleep Meditation',
        description: 'Soothing bedtime stories and guided meditations designed to help you unwind and fall asleep naturally. Perfect for insomnia relief.',
        category: 'audio',
        emotionTag: ['sleep', 'relaxation', 'insomnia'],
        readTime: 45,
        imageUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=250&fit=crop',
        link: 'https://www.calm.com/sleep-stories'
      },
      {
        _id: '13',
        title: 'Anxiety Relief Binaural Beats',
        description: 'Scientifically designed binaural beats at specific frequencies to help reduce anxiety and promote mental clarity.',
        category: 'audio',
        emotionTag: ['anxiety', 'binaural', 'science'],
        readTime: 30,
        imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=250&fit=crop',
        link: 'https://open.spotify.com/playlist/4uVxy6W6ckB2UBNK1Guez2'
      },
      {
        _id: '14',
        title: 'Motivational Podcast: Mental Health Matters',
        description: 'Weekly episodes featuring mental health experts, student stories, and practical advice for maintaining psychological wellbeing.',
        category: 'audio',
        emotionTag: ['motivation', 'education', 'stories'],
        readTime: 35,
        imageUrl: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&h=250&fit=crop',
        link: 'https://open.spotify.com/show/2Shpxw7dPoxRJCdfFXTWLE'
      },
      {
        _id: '15',
        title: 'Mindfulness Bell Meditation Timer',
        description: 'Customizable meditation timer with various bell sounds to guide your practice sessions from 5 minutes to 1 hour.',
        category: 'audio',
        emotionTag: ['meditation', 'timer', 'mindfulness'],
        readTime: 25,
        imageUrl: 'https://images.unsplash.com/photo-1602192509154-0b900ee1f851?w=400&h=250&fit=crop',
        link: 'https://insighttimer.com'
      },

      // Interactive Exercises
      {
        _id: '16',
        title: 'Gratitude Journal Template',
        description: 'A structured gratitude practice with prompts and exercises to cultivate positivity and improve overall mental wellbeing.',
        category: 'exercise',
        emotionTag: ['gratitude', 'journaling', 'positivity'],
        readTime: 15,
        imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=250&fit=crop',
        link: 'https://drive.google.com/file/d/1example/view'
      },
      {
        _id: '17',
        title: 'Cognitive Restructuring Worksheets',
        description: 'CBT-based worksheets to identify and challenge negative thought patterns, helping you develop healthier thinking habits.',
        category: 'exercise',
        emotionTag: ['cbt', 'thoughts', 'restructuring'],
        readTime: 20,
        imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=250&fit=crop',
        link: 'https://psychologytools.com/professional'
      },
      {
        _id: '18',
        title: 'Mood Tracking Charts',
        description: 'Weekly and monthly mood tracking templates to identify patterns, triggers, and progress in your mental health journey.',
        category: 'exercise',
        emotionTag: ['mood', 'tracking', 'patterns'],
        readTime: 10,
        imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop',
        link: 'https://drive.google.com/file/d/1moodtracker/view'
      }
    ];

    setResources(demoResources);
    setFilteredResources(demoResources);
    setLoading(false);
  }, []);

  useEffect(() => {
    filterResources();
  }, [resources, selectedCategory, selectedEmotion, searchQuery]);

  // Remove the fetchResources function since we're using demo data
  // const fetchResources = async () => {
  //   try {
  //     const response = await resourceService.getResources();
  //     setResources(response.resources);
  //     setFilteredResources(response.resources);
  //   } catch (error) {
  //     console.error('Error fetching resources:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const filterResources = () => {
    let filtered = [...resources];

    // Filter by mental health category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((resource) => {
        const categoryMapping = {
          'anxiety-stress': ['anxiety', 'stress', 'nervousness', 'panic'],
          'depression-mood': ['sadness', 'disappointment'],
          'academic-pressure': ['exam', 'academic', 'procrastination', 'time management'],
          'sleep-wellness': ['sleep', 'rest'],
          'mindfulness-meditation': ['meditation', 'mindfulness'],
          'breathing-exercises': ['breathing'],
          'self-care': ['self-care', 'gratitude', 'optimism'],
          'social-anxiety': ['social', 'fear'],
          'time-management': ['time', 'productivity', 'procrastination']
        };
        
        const keywords = categoryMapping[selectedCategory] || [];
        return keywords.some(keyword => 
          resource.title.toLowerCase().includes(keyword) ||
          resource.description.toLowerCase().includes(keyword) ||
          resource.emotionTag.some(tag => tag.toLowerCase().includes(keyword))
        );
      });
    }

    // Filter by emotion
    if (selectedEmotion !== 'all') {
      filtered = filtered.filter((r) => 
        r.emotionTag.some((tag) => tag.toLowerCase() === selectedEmotion.toLowerCase())
      );
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((r) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredResources(filtered);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      article: '📄',
      exercise: '🏃',
      tip: '💡',
      meditation: '🧘',
      breathing: '🌬️',
      video: '🎥',
      audio: '🎵',
    };
    return icons[category] || '📚';
  };

  const getCategoryColor = (category) => {
    const colors = {
      article: 'bg-blue-100 text-blue-700',
      exercise: 'bg-green-100 text-green-700',
      tip: 'bg-yellow-100 text-yellow-700',
      meditation: 'bg-purple-100 text-purple-700',
      breathing: 'bg-cyan-100 text-cyan-700',
      video: 'bg-pink-100 text-pink-700',
      audio: 'bg-indigo-100 text-indigo-700',
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <FaBook className="text-primary-600 text-3xl" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Resource Hub</h1>
                <p className="text-gray-600">Self-help articles, exercises, and wellness tips</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Back to Home
              </button>
              <button
                onClick={() => navigate('/chat')}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Start AI Chat
              </button>
            </div>
          </div>

          {/* Quick Access Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <button
              onClick={() => setSelectedCategory('anxiety-stress')}
              className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg text-center transition-colors"
            >
              <div className="text-2xl mb-2">😰</div>
              <div className="text-sm font-medium text-blue-700">Anxiety & Stress</div>
            </button>
            <button
              onClick={() => setSelectedCategory('mindfulness-meditation')}
              className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-center transition-colors"
            >
              <div className="text-2xl mb-2">🧘</div>
              <div className="text-sm font-medium text-purple-700">Mindfulness</div>
            </button>
            <button
              onClick={() => setSelectedCategory('academic-pressure')}
              className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg text-center transition-colors"
            >
              <div className="text-2xl mb-2">📚</div>
              <div className="text-sm font-medium text-orange-700">Study Stress</div>
            </button>
            <button
              onClick={() => setSelectedCategory('self-care')}
              className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-center transition-colors"
            >
              <div className="text-2xl mb-2">💚</div>
              <div className="text-sm font-medium text-green-700">Self-Care</div>
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-2 mb-3">
            <FaFilter className="text-gray-600" />
            <span className="font-medium text-gray-700">Filters:</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {categoryLabels[cat] || cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Emotion Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Emotion</label>
              <select
                value={selectedEmotion}
                onChange={(e) => setSelectedEmotion(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {emotions.map((emotion) => (
                  <option key={emotion} value={emotion}>
                    {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-gray-600">
            Showing <span className="font-medium">{filteredResources.length}</span> resources
          </p>
        </div>

        {filteredResources.length === 0 ? (
          <div className="text-center py-16">
            <FaHeart className="text-gray-300 text-6xl mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No resources found matching your criteria.</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedEmotion('all');
                setSearchQuery('');
              }}
              className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => (
              <div
                key={resource._id}
                className="card hover:shadow-xl transition-shadow duration-200 cursor-pointer"
              >
                {/* Resource Image */}
                {resource.imageUrl && (
                  <img
                    src={resource.imageUrl}
                    alt={resource.title}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                )}

                {/* Category Badge */}
                <div className="flex items-center space-x-2 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(resource.category)}`}>
                    {getCategoryIcon(resource.category)} {resource.category}
                  </span>
                  <div className="flex items-center text-gray-500 text-sm">
                    <FaClock className="mr-1" />
                    {resource.readTime} min
                  </div>
                </div>

                {/* Title and Description */}
                <h3 className="text-xl font-bold text-gray-900 mb-2">{resource.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{resource.description}</p>

                {/* Emotion Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {resource.emotionTag.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Link */}
                {resource.link && (
                  <a
                    href={resource.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium text-sm"
                  >
                    Read More <FaExternalLinkAlt className="ml-2" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;
