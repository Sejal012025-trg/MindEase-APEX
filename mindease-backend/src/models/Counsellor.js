import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  slots: [{
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    isBooked: {
      type: Boolean,
      default: false
    }
  }]
});

const counsellorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide counsellor name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  specialization: {
    type: [String],
    required: true,
    enum: [
      'Anxiety & Stress',
      'Depression',
      'Academic Pressure',
      'Relationship Issues',
      'Trauma & PTSD',
      'Self-esteem & Confidence',
      'Career Counseling',
      'Addiction',
      'General Mental Health'
    ]
  },
  qualification: {
    type: String,
    required: [true, 'Please provide qualification']
  },
  experience: {
    type: Number,
    required: [true, 'Please provide years of experience']
  },
  bio: {
    type: String,
    required: true,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  imageUrl: {
    type: String,
    default: 'https://ui-avatars.com/api/?name=Counsellor&background=4F46E5&color=fff'
  },
  rating: {
    type: Number,
    default: 5.0,
    min: 0,
    max: 5
  },
  totalSessions: {
    type: Number,
    default: 0
  },
  availability: [availabilitySchema],
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  languages: {
    type: [String],
    default: ['English']
  },
  sessionDuration: {
    type: Number,
    default: 60, // minutes
    min: 30,
    max: 120
  },
  sessionFee: {
    type: Number,
    default: 0 // Free for students in MVP
  }
}, {
  timestamps: true
});

// Index for faster queries
counsellorSchema.index({ specialization: 1, isActive: 1, isVerified: 1 });
counsellorSchema.index({ rating: -1 });

// Virtual for available slots count
counsellorSchema.virtual('availableSlotsCount').get(function() {
  let count = 0;
  this.availability.forEach(day => {
    count += day.slots.filter(slot => !slot.isBooked).length;
  });
  return count;
});

// Method to check if counsellor has available slot
counsellorSchema.methods.hasAvailableSlot = function(day, time) {
  const daySchedule = this.availability.find(a => a.day === day);
  if (!daySchedule) return false;
  
  const slot = daySchedule.slots.find(s => s.startTime === time && !s.isBooked);
  return !!slot;
};

// Method to book a slot
counsellorSchema.methods.bookSlot = async function(day, time) {
  const daySchedule = this.availability.find(a => a.day === day);
  if (!daySchedule) {
    throw new Error('Day not found in availability');
  }
  
  const slot = daySchedule.slots.find(s => s.startTime === time && !s.isBooked);
  if (!slot) {
    throw new Error('Slot not available');
  }
  
  slot.isBooked = true;
  this.totalSessions += 1;
  await this.save();
  return slot;
};

// Method to release a slot
counsellorSchema.methods.releaseSlot = async function(day, time) {
  const daySchedule = this.availability.find(a => a.day === day);
  if (!daySchedule) return;
  
  const slot = daySchedule.slots.find(s => s.startTime === time);
  if (slot) {
    slot.isBooked = false;
    await this.save();
  }
};

const Counsellor = mongoose.model('Counsellor', counsellorSchema);

export default Counsellor;
