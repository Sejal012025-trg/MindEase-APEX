import Counsellor from '../models/Counsellor.js';

// @desc    Get all counsellors
// @route   GET /api/counsellors
// @access  Public
export const getCounsellors = async (req, res, next) => {
  try {
    const { specialization, isActive, minRating, limit = 20 } = req.query;
    
    const filter = { isVerified: true };
    
    if (specialization) {
      filter.specialization = specialization;
    }
    
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    
    if (minRating) {
      filter.rating = { $gte: parseFloat(minRating) };
    }
    
    const counsellors = await Counsellor.find(filter)
      .select('-__v')
      .limit(parseInt(limit))
      .sort({ rating: -1, totalSessions: -1 });
    
    res.status(200).json({
      success: true,
      count: counsellors.length,
      counsellors
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single counsellor by ID
// @route   GET /api/counsellors/:id
// @access  Public
export const getCounsellor = async (req, res, next) => {
  try {
    const counsellor = await Counsellor.findById(req.params.id).select('-__v');
    
    if (!counsellor) {
      return res.status(404).json({
        success: false,
        message: 'Counsellor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      counsellor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get counsellor availability
// @route   GET /api/counsellors/:id/availability
// @access  Public
export const getCounsellorAvailability = async (req, res, next) => {
  try {
    const counsellor = await Counsellor.findById(req.params.id)
      .select('name availability sessionDuration');
    
    if (!counsellor) {
      return res.status(404).json({
        success: false,
        message: 'Counsellor not found'
      });
    }
    
    // Filter out booked slots
    const availableSlots = counsellor.availability.map(day => ({
      day: day.day,
      slots: day.slots.filter(slot => !slot.isBooked).map(slot => ({
        startTime: slot.startTime,
        endTime: slot.endTime
      }))
    })).filter(day => day.slots.length > 0);
    
    res.status(200).json({
      success: true,
      counsellorName: counsellor.name,
      sessionDuration: counsellor.sessionDuration,
      availability: availableSlots
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get counsellors by specialization
// @route   GET /api/counsellors/specialization/:spec
// @access  Public
export const getCounsellorsBySpecialization = async (req, res, next) => {
  try {
    const { spec } = req.params;
    
    const counsellors = await Counsellor.find({
      specialization: spec,
      isVerified: true,
      isActive: true
    })
    .select('-__v')
    .sort({ rating: -1, totalSessions: -1 });
    
    res.status(200).json({
      success: true,
      count: counsellors.length,
      specialization: spec,
      counsellors
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new counsellor (Admin only - for seeding)
// @route   POST /api/counsellors
// @access  Private/Admin
export const createCounsellor = async (req, res, next) => {
  try {
    const counsellor = await Counsellor.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Counsellor created successfully',
      counsellor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update counsellor
// @route   PUT /api/counsellors/:id
// @access  Private/Admin
export const updateCounsellor = async (req, res, next) => {
  try {
    const counsellor = await Counsellor.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );
    
    if (!counsellor) {
      return res.status(404).json({
        success: false,
        message: 'Counsellor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Counsellor updated successfully',
      counsellor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete counsellor
// @route   DELETE /api/counsellors/:id
// @access  Private/Admin
export const deleteCounsellor = async (req, res, next) => {
  try {
    const counsellor = await Counsellor.findByIdAndDelete(req.params.id);
    
    if (!counsellor) {
      return res.status(404).json({
        success: false,
        message: 'Counsellor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Counsellor deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Seed counsellors with sample data
// @route   POST /api/counsellors/seed
// @access  Private/Admin
export const seedCounsellors = async (req, res, next) => {
  try {
    // Clear existing counsellors
    await Counsellor.deleteMany({});
    
    const sampleCounsellors = [
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@mindease.com',
        specialization: ['Anxiety & Stress', 'Academic Pressure'],
        qualification: 'PhD in Clinical Psychology',
        experience: 8,
        bio: 'Specializing in helping students manage academic stress and anxiety. Over 8 years of experience in university counseling.',
        rating: 4.9,
        totalSessions: 245,
        isVerified: true,
        isActive: true,
        languages: ['English', 'Spanish'],
        imageUrl: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=4F46E5&color=fff',
        availability: [
          {
            day: 'Monday',
            slots: [
              { startTime: '09:00', endTime: '10:00', isBooked: false },
              { startTime: '10:00', endTime: '11:00', isBooked: false },
              { startTime: '14:00', endTime: '15:00', isBooked: false }
            ]
          },
          {
            day: 'Wednesday',
            slots: [
              { startTime: '09:00', endTime: '10:00', isBooked: false },
              { startTime: '11:00', endTime: '12:00', isBooked: false },
              { startTime: '15:00', endTime: '16:00', isBooked: false }
            ]
          },
          {
            day: 'Friday',
            slots: [
              { startTime: '10:00', endTime: '11:00', isBooked: false },
              { startTime: '14:00', endTime: '15:00', isBooked: false }
            ]
          }
        ]
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@mindease.com',
        specialization: ['Depression', 'Self-esteem & Confidence'],
        qualification: 'MD, Psychiatrist',
        experience: 12,
        bio: 'Board-certified psychiatrist with extensive experience in treating depression and building self-confidence in young adults.',
        rating: 4.8,
        totalSessions: 189,
        isVerified: true,
        isActive: true,
        languages: ['English', 'Mandarin'],
        imageUrl: 'https://ui-avatars.com/api/?name=Michael+Chen&background=10B981&color=fff',
        availability: [
          {
            day: 'Tuesday',
            slots: [
              { startTime: '10:00', endTime: '11:00', isBooked: false },
              { startTime: '13:00', endTime: '14:00', isBooked: false },
              { startTime: '16:00', endTime: '17:00', isBooked: false }
            ]
          },
          {
            day: 'Thursday',
            slots: [
              { startTime: '09:00', endTime: '10:00', isBooked: false },
              { startTime: '14:00', endTime: '15:00', isBooked: false }
            ]
          }
        ]
      },
      {
        name: 'Dr. Emily Rodriguez',
        email: 'emily.rodriguez@mindease.com',
        specialization: ['Relationship Issues', 'Trauma & PTSD'],
        qualification: 'Licensed Marriage and Family Therapist',
        experience: 10,
        bio: 'Compassionate therapist specializing in relationship counseling and trauma recovery for college students.',
        rating: 5.0,
        totalSessions: 156,
        isVerified: true,
        isActive: true,
        languages: ['English', 'Spanish', 'Portuguese'],
        imageUrl: 'https://ui-avatars.com/api/?name=Emily+Rodriguez&background=F59E0B&color=fff',
        availability: [
          {
            day: 'Monday',
            slots: [
              { startTime: '13:00', endTime: '14:00', isBooked: false },
              { startTime: '15:00', endTime: '16:00', isBooked: false }
            ]
          },
          {
            day: 'Wednesday',
            slots: [
              { startTime: '10:00', endTime: '11:00', isBooked: false },
              { startTime: '13:00', endTime: '14:00', isBooked: false },
              { startTime: '16:00', endTime: '17:00', isBooked: false }
            ]
          },
          {
            day: 'Friday',
            slots: [
              { startTime: '09:00', endTime: '10:00', isBooked: false },
              { startTime: '11:00', endTime: '12:00', isBooked: false }
            ]
          }
        ]
      },
      {
        name: 'Dr. James Wilson',
        email: 'james.wilson@mindease.com',
        specialization: ['Career Counseling', 'Academic Pressure', 'General Mental Health'],
        qualification: 'EdD in Counseling Psychology',
        experience: 15,
        bio: 'Experienced career counselor helping students navigate academic challenges and career decisions with confidence.',
        rating: 4.7,
        totalSessions: 312,
        isVerified: true,
        isActive: true,
        languages: ['English', 'French'],
        imageUrl: 'https://ui-avatars.com/api/?name=James+Wilson&background=EF4444&color=fff',
        availability: [
          {
            day: 'Tuesday',
            slots: [
              { startTime: '09:00', endTime: '10:00', isBooked: false },
              { startTime: '11:00', endTime: '12:00', isBooked: false }
            ]
          },
          {
            day: 'Thursday',
            slots: [
              { startTime: '10:00', endTime: '11:00', isBooked: false },
              { startTime: '13:00', endTime: '14:00', isBooked: false },
              { startTime: '15:00', endTime: '16:00', isBooked: false }
            ]
          },
          {
            day: 'Saturday',
            slots: [
              { startTime: '10:00', endTime: '11:00', isBooked: false },
              { startTime: '11:00', endTime: '12:00', isBooked: false }
            ]
          }
        ]
      },
      {
        name: 'Dr. Priya Sharma',
        email: 'priya.sharma@mindease.com',
        specialization: ['Anxiety & Stress', 'Depression', 'General Mental Health'],
        qualification: 'PhD in Clinical Psychology',
        experience: 6,
        bio: 'Young and relatable therapist who understands the unique pressures of modern student life.',
        rating: 4.9,
        totalSessions: 98,
        isVerified: true,
        isActive: true,
        languages: ['English', 'Hindi', 'Urdu'],
        imageUrl: 'https://ui-avatars.com/api/?name=Priya+Sharma&background=8B5CF6&color=fff',
        availability: [
          {
            day: 'Monday',
            slots: [
              { startTime: '11:00', endTime: '12:00', isBooked: false },
              { startTime: '16:00', endTime: '17:00', isBooked: false }
            ]
          },
          {
            day: 'Wednesday',
            slots: [
              { startTime: '14:00', endTime: '15:00', isBooked: false }
            ]
          },
          {
            day: 'Friday',
            slots: [
              { startTime: '13:00', endTime: '14:00', isBooked: false },
              { startTime: '15:00', endTime: '16:00', isBooked: false },
              { startTime: '16:00', endTime: '17:00', isBooked: false }
            ]
          }
        ]
      }
    ];
    
    const counsellors = await Counsellor.insertMany(sampleCounsellors);
    
    res.status(201).json({
      success: true,
      message: `Seeded ${counsellors.length} counsellors successfully`,
      count: counsellors.length,
      counsellors
    });
  } catch (error) {
    next(error);
  }
};
