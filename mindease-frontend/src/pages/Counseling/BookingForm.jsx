import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Video, Phone, MessageSquare, User, ChevronLeft, Check } from 'lucide-react';

const BookingForm = () => {
  const { counselorId } = useParams();
  const navigate = useNavigate();
  
  const [counselor, setCounselor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    selectedDay: '',
    selectedSlot: null,
    date: '',
    reason: '',
    emotionTag: '',
    meetingType: 'video'
  });

  const emotions = [
    'Anxiety', 'Stress', 'Depression', 'Loneliness', 
    'Anger', 'Confusion', 'Overwhelmed', 'Sadness'
  ];

  const meetingTypes = [
    { value: 'video', label: 'Video Call', icon: Video, description: 'Face-to-face video session' },
    { value: 'audio', label: 'Voice Call', icon: Phone, description: 'Audio-only session' },
    { value: 'chat', label: 'Text Chat', icon: MessageSquare, description: 'Written conversation' },
    { value: 'in-person', label: 'In-Person', icon: User, description: 'Meet at campus counseling center' }
  ];

  useEffect(() => {
    fetchCounselorData();
  }, [counselorId]);

  const fetchCounselorData = async () => {
    try {
      setLoading(true);
      
      // Fetch counselor details
      const counselorRes = await fetch(`http://localhost:5000/api/counsellors/${counselorId}`);
      const counselorData = await counselorRes.json();
      
      if (counselorData.success) {
        setCounselor(counselorData.counselor);
      }
      
      // Fetch availability
      const availRes = await fetch(`http://localhost:5000/api/counsellors/${counselorId}/availability`);
      const availData = await availRes.json();
      
      if (availData.success) {
        setAvailability(availData.availability);
      }
    } catch (error) {
      console.error('Error fetching counselor data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDaySelect = (day) => {
    setFormData({ ...formData, selectedDay: day, selectedSlot: null });
  };

  const handleSlotSelect = (slot) => {
    setFormData({ ...formData, selectedSlot: slot });
  };

  const getNextDateForDay = (dayName) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const targetDay = days.indexOf(dayName);
    const today = new Date();
    const currentDay = today.getDay();
    
    let daysUntilTarget = targetDay - currentDay;
    if (daysUntilTarget <= 0) {
      daysUntilTarget += 7;
    }
    
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + daysUntilTarget);
    
    return targetDate.toISOString().split('T')[0];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.selectedDay || !formData.selectedSlot || !formData.reason || !formData.emotionTag) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      
      const bookingData = {
        counsellorId: counselorId,
        date: getNextDateForDay(formData.selectedDay),
        day: formData.selectedDay,
        startTime: formData.selectedSlot.startTime,
        endTime: formData.selectedSlot.endTime,
        reason: formData.reason,
        emotionTag: formData.emotionTag,
        meetingType: formData.meetingType
      };

      const response = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (data.success) {
        alert('Appointment booked successfully!');
        navigate('/counseling/appointments');
      } else {
        alert(data.message || 'Failed to book appointment');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('An error occurred while booking the appointment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!counselor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Counselor not found</p>
          <button
            onClick={() => navigate('/counseling')}
            className="text-indigo-600 hover:text-indigo-700"
          >
            Back to Counselors
          </button>
        </div>
      </div>
    );
  }

  const selectedDayAvailability = availability.find(a => a.day === formData.selectedDay);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/counseling')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ChevronLeft className="w-5 h-5 mr-1" />
          Back to Counselors
        </button>

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center gap-4">
            <img
              src={counselor.imageUrl}
              alt={counselor.name}
              className="w-16 h-16 rounded-full object-cover"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{counselor.name}</h1>
              <p className="text-gray-600">{counselor.qualification}</p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Book Your Session</h2>

          {/* Step 1: Select Day */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              1. Select a Day <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {availability.map((avail) => (
                <button
                  key={avail.day}
                  type="button"
                  onClick={() => handleDaySelect(avail.day)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    formData.selectedDay === avail.day
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Calendar className="w-5 h-5 mx-auto mb-1" />
                  <p className="font-medium text-sm">{avail.day}</p>
                  <p className="text-xs text-gray-500">{avail.slots.length} slots</p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Select Time Slot */}
          {formData.selectedDay && (
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                2. Select Time Slot <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {selectedDayAvailability?.slots.map((slot, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSlotSelect(slot)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      formData.selectedSlot === slot
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Clock className="w-5 h-5 mx-auto mb-1" />
                    <p className="font-medium text-sm">{slot.startTime}</p>
                    <p className="text-xs text-gray-500">to {slot.endTime}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Meeting Type */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              3. Select Meeting Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {meetingTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, meetingType: type.value })}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      formData.meetingType === type.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className={`w-5 h-5 mt-0.5 ${
                        formData.meetingType === type.value ? 'text-indigo-600' : 'text-gray-400'
                      }`} />
                      <div>
                        <p className="font-medium text-gray-900">{type.label}</p>
                        <p className="text-sm text-gray-500">{type.description}</p>
                      </div>
                      {formData.meetingType === type.value && (
                        <Check className="w-5 h-5 text-indigo-600 ml-auto" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: How are you feeling? */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              4. How are you feeling? <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.emotionTag}
              onChange={(e) => setFormData({ ...formData, emotionTag: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            >
              <option value="">Select your primary emotion</option>
              {emotions.map(emotion => (
                <option key={emotion} value={emotion}>{emotion}</option>
              ))}
            </select>
          </div>

          {/* Step 5: Reason */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              5. What would you like to discuss? <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              placeholder="Share what's on your mind... (This helps the counselor prepare for your session)"
              required
            />
            <p className="text-xs text-gray-500 mt-2">
              Your information is confidential and will only be shared with your counselor.
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/counseling')}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
