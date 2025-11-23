import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Calendar, Globe, Award, Clock } from 'lucide-react';

const CounselorCard = ({ counselor, onBook }) => {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <img
            src={counselor.imageUrl || '/default-avatar.png'}
            alt={counselor.name}
            className="w-20 h-20 rounded-full object-cover ring-4 ring-indigo-50"
          />
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{counselor.name}</h3>
                <p className="text-sm text-gray-600">{counselor.qualification}</p>
              </div>
              {counselor.isVerified && (
                <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs font-medium">
                  <Award className="w-3 h-3" />
                  Verified
                </div>
              )}
            </div>
            
            {/* Rating */}
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="ml-1 font-semibold text-gray-900">{counselor.rating.toFixed(1)}</span>
              </div>
              <span className="text-sm text-gray-500">•</span>
              <span className="text-sm text-gray-600">{counselor.totalSessions} sessions</span>
              <span className="text-sm text-gray-500">•</span>
              <span className="text-sm text-gray-600">{counselor.experience} years exp</span>
            </div>
          </div>
        </div>

        {/* Specializations */}
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Specializations:</p>
          <div className="flex flex-wrap gap-2">
            {counselor.specialization.slice(0, 3).map((spec, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700"
              >
                {spec}
              </span>
            ))}
            {counselor.specialization.length > 3 && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                +{counselor.specialization.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Bio */}
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{counselor.bio}</p>

        {/* Languages */}
        <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
          <Globe className="w-4 h-4" />
          <span>{counselor.languages.join(', ')}</span>
        </div>

        {/* Availability Indicator */}
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-green-600" />
          <span className="text-sm text-gray-700">
            {counselor.availableSlotsCount > 0 ? (
              <span className="text-green-600 font-medium">
                {counselor.availableSlotsCount} slots available
              </span>
            ) : (
              <span className="text-gray-500">No slots available</span>
            )}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            to={`/counseling/counselor/${counselor._id}`}
            className="flex-1 px-4 py-2 text-center border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-medium"
          >
            View Profile
          </Link>
          <button
            onClick={() => onBook(counselor)}
            disabled={counselor.availableSlotsCount === 0}
            className={`flex-1 px-4 py-2 text-center rounded-lg font-medium transition-colors ${
              counselor.availableSlotsCount > 0
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            Book Session
          </button>
        </div>
      </div>
    </div>
  );
};

const CounselorList = () => {
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    specialization: '',
    minRating: '',
    search: ''
  });

  useEffect(() => {
    fetchCounselors();
  }, [filters]);

  const fetchCounselors = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.specialization) queryParams.append('specialization', filters.specialization);
      if (filters.minRating) queryParams.append('minRating', filters.minRating);

      const response = await fetch(`http://localhost:5000/api/counsellors?${queryParams}`);
      const data = await response.json();
      
      if (data.success) {
        let filtered = data.counsellors;
        if (filters.search) {
          filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(filters.search.toLowerCase()) ||
            c.specialization.some(s => s.toLowerCase().includes(filters.search.toLowerCase()))
          );
        }
        setCounselors(filtered);
      }
    } catch (error) {
      console.error('Error fetching counselors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookCounselor = (counselor) => {
    // Navigate to booking page with counselor data
    window.location.href = `/counseling/book/${counselor._id}`;
  };

  const specializations = [
    'All',
    'Anxiety & Stress',
    'Depression',
    'Academic Pressure',
    'Relationship Issues',
    'Self-esteem & Confidence',
    'Trauma & PTSD',
    'Career Counseling'
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Counselor</h1>
          <p className="text-gray-600">Connect with verified mental health professionals</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <input
                type="text"
                placeholder="Name or specialization..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialization
              </label>
              <select
                value={filters.specialization}
                onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {specializations.map(spec => (
                  <option key={spec} value={spec === 'All' ? '' : spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            {/* Minimum Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Rating
              </label>
              <select
                value={filters.minRating}
                onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">All Ratings</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
                <option value="3.5">3.5+ Stars</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading counselors...</p>
          </div>
        ) : counselors.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600">No counselors found matching your criteria.</p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-600">
              Showing {counselors.length} counselor{counselors.length !== 1 ? 's' : ''}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {counselors.map(counselor => (
                <CounselorCard
                  key={counselor._id}
                  counselor={counselor}
                  onBook={handleBookCounselor}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CounselorList;
