import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  counsellorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Counsellor',
    required: [true, 'Counsellor ID is required']
  },
  date: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  reason: {
    type: String,
    required: [true, 'Please provide reason for appointment'],
    maxlength: [500, 'Reason cannot exceed 500 characters']
  },
  emotionTag: {
    type: String,
    enum: [
      'anxiety', 'stress', 'depression', 'sadness', 'fear',
      'anger', 'loneliness', 'overwhelmed', 'hopeless', 'general'
    ],
    default: 'general'
  },
  meetingType: {
    type: String,
    enum: ['video', 'audio', 'chat', 'in-person'],
    default: 'video'
  },
  meetingLink: {
    type: String,
    default: null
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  counsellorNotes: {
    type: String,
    maxlength: [1000, 'Counsellor notes cannot exceed 1000 characters']
  },
  isFirstTime: {
    type: Boolean,
    default: true
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  },
  feedback: {
    type: String,
    maxlength: [500, 'Feedback cannot exceed 500 characters']
  },
  cancelledBy: {
    type: String,
    enum: ['user', 'counsellor', 'admin', null],
    default: null
  },
  cancellationReason: {
    type: String,
    maxlength: [300, 'Cancellation reason cannot exceed 300 characters']
  },
  isEncrypted: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Compound indexes for faster queries
appointmentSchema.index({ userId: 1, status: 1, date: -1 });
appointmentSchema.index({ counsellorId: 1, status: 1, date: -1 });
appointmentSchema.index({ date: 1, status: 1 });
appointmentSchema.index({ status: 1, createdAt: -1 });

// Virtual for appointment duration
appointmentSchema.virtual('duration').get(function() {
  const start = this.startTime.split(':');
  const end = this.endTime.split(':');
  const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
  const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);
  return endMinutes - startMinutes;
});

// Virtual for is upcoming
appointmentSchema.virtual('isUpcoming').get(function() {
  return this.date > new Date() && this.status === 'confirmed';
});

// Virtual for is past
appointmentSchema.virtual('isPast').get(function() {
  return this.date < new Date();
});

// Pre-save hook to generate meeting link
appointmentSchema.pre('save', async function(next) {
  if (this.isNew && this.meetingType === 'video' && !this.meetingLink) {
    // Generate unique meeting link (placeholder - integrate with actual video service)
    this.meetingLink = `https://meet.mindease.app/${this._id}`;
  }
  
  // Auto-complete past appointments
  if (this.date < new Date() && this.status === 'confirmed') {
    this.status = 'completed';
  }
  
  next();
});

// Method to check if appointment can be cancelled
appointmentSchema.methods.canCancel = function() {
  const now = new Date();
  const appointmentTime = this.date;
  const hoursDifference = (appointmentTime - now) / (1000 * 60 * 60);
  
  // Can cancel if more than 24 hours before appointment
  return hoursDifference > 24 && ['pending', 'confirmed'].includes(this.status);
};

// Method to cancel appointment
appointmentSchema.methods.cancelAppointment = async function(cancelledBy, reason) {
  if (!this.canCancel()) {
    throw new Error('Cannot cancel appointment less than 24 hours before scheduled time');
  }
  
  this.status = 'cancelled';
  this.cancelledBy = cancelledBy;
  this.cancellationReason = reason;
  
  // Release counsellor slot
  const Counsellor = mongoose.model('Counsellor');
  const counsellor = await Counsellor.findById(this.counsellorId);
  if (counsellor) {
    await counsellor.releaseSlot(this.day, this.startTime);
  }
  
  await this.save();
  return this;
};

// Method to complete appointment with rating
appointmentSchema.methods.completeWithRating = async function(rating, feedback) {
  if (this.status !== 'completed') {
    this.status = 'completed';
  }
  
  this.rating = rating;
  this.feedback = feedback;
  
  // Update counsellor rating
  const Counsellor = mongoose.model('Counsellor');
  const counsellor = await Counsellor.findById(this.counsellorId);
  if (counsellor) {
    const Appointment = mongoose.model('Appointment');
    const completedAppointments = await Appointment.find({
      counsellorId: this.counsellorId,
      status: 'completed',
      rating: { $ne: null }
    });
    
    const totalRating = completedAppointments.reduce((sum, apt) => sum + apt.rating, 0) + rating;
    counsellor.rating = totalRating / (completedAppointments.length + 1);
    await counsellor.save();
  }
  
  await this.save();
  return this;
};

// Static method to get upcoming appointments
appointmentSchema.statics.getUpcoming = function(userId) {
  return this.find({
    userId,
    date: { $gte: new Date() },
    status: { $in: ['pending', 'confirmed'] }
  })
  .populate('counsellorId', 'name specialization imageUrl rating')
  .sort({ date: 1 });
};

// Static method to get past appointments
appointmentSchema.statics.getPast = function(userId) {
  return this.find({
    userId,
    date: { $lt: new Date() },
    status: { $in: ['completed', 'no-show'] }
  })
  .populate('counsellorId', 'name specialization imageUrl rating')
  .sort({ date: -1 });
};

const Appointment = mongoose.model('Appointment', appointmentSchema);

export default Appointment;
