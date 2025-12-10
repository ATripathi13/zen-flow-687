const mongoose = require('mongoose');

const completedPoseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Pose name is required'],
    trim: true,
    maxlength: [100, 'Pose name cannot exceed 100 characters']
  },
  sanskritName: {
    type: String,
    trim: true,
    maxlength: [100, 'Sanskrit name cannot exceed 100 characters']
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 second']
  },
  actualDuration: {
    type: Number,
    min: [1, 'Actual duration must be at least 1 second']
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: [true, 'Pose difficulty is required']
  },
  category: {
    type: String,
    enum: ['standing', 'seated', 'backbend', 'forward-fold', 'twist', 'inversion', 'arm-balance', 'hip-opener', 'core', 'relaxation'],
    required: [true, 'Pose category is required']
  },
  breathCount: {
    type: Number,
    min: [1, 'Breath count must be at least 1']
  },
  actualBreathCount: {
    type: Number,
    min: [1, 'Actual breath count must be at least 1']
  },
  completed: {
    type: Boolean,
    default: true
  },
  skipped: {
    type: Boolean,
    default: false
  },
  modified: {
    type: Boolean,
    default: false
  },
  modificationUsed: {
    type: String,
    trim: true,
    maxlength: [200, 'Modification description cannot exceed 200 characters']
  },
  userRating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  userNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'User notes cannot exceed 500 characters']
  }
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  sequenceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AsanaSequence',
    required: [true, 'Sequence ID is required']
  },
  sequenceTitle: {
    type: String,
    required: [true, 'Sequence title is required'],
    trim: true,
    maxlength: [150, 'Sequence title cannot exceed 150 characters']
  },
  sessionDate: {
    type: Date,
    required: [true, 'Session date is required'],
    default: Date.now
  },
  startTime: {
    type: Date,
    required: [true, 'Start time is required']
  },
  endTime: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value > this.startTime;
      },
      message: 'End time must be after start time'
    }
  },
  duration: {
    type: Number,
    required: [true, 'Session duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  plannedDuration: {
    type: Number,
    required: [true, 'Planned duration is required'],
    min: [1, 'Planned duration must be at least 1 minute']
  },
  completedPoses: {
    type: [completedPoseSchema],
    required: [true, 'Completed poses are required'],
    validate: {
      validator: function(poses) {
        return poses && poses.length > 0;
      },
      message: 'Session must contain at least one completed pose'
    }
  },
  totalPoses: {
    type: Number,
    required: [true, 'Total poses count is required'],
    min: [1, 'Total poses must be at least 1']
  },
  completedPosesCount: {
    type: Number,
    required: [true, 'Completed poses count is required'],
    min: [0, 'Completed poses count cannot be negative']
  },
  skippedPosesCount: {
    type: Number,
    default: 0,
    min: [0, 'Skipped poses count cannot be negative']
  },
  completionPercentage: {
    type: Number,
    required: [true, 'Completion percentage is required'],
    min: [0, 'Completion percentage cannot be negative'],
    max: [100, 'Completion percentage cannot exceed 100']
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'mixed'],
    required: [true, 'Session difficulty is required']
  },
  focus: {
    type: [String],
    enum: ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding'],
    required: [true, 'Session focus is required']
  },
  environment: {
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    temperature: {
      type: Number,
      min: [-40, 'Temperature too low'],
      max: [60, 'Temperature too high']
    },
    humidity: {
      type: Number,
      min: [0, 'Humidity cannot be negative'],
      max: [100, 'Humidity cannot exceed 100%']
    },
    equipmentUsed: [{
      type: String,
      trim: true,
      maxlength: [50, 'Equipment name cannot exceed 50 characters']
    }]
  },
  userExperience: {
    energyBefore: {
      type: Number,
      min: [1, 'Energy level must be at least 1'],
      max: [10, 'Energy level cannot exceed 10']
    },
    energyAfter: {
      type: Number,
      min: [1, 'Energy level must be at least 1'],
      max: [10, 'Energy level cannot exceed 10']
    },
    moodBefore: {
      type: String,
      enum: ['very-negative', 'negative', 'neutral', 'positive', 'very-positive']
    },
    moodAfter: {
      type: String,
      enum: ['very-negative', 'negative', 'neutral', 'positive', 'very-positive']
    },
    stressBefore: {
      type: Number,
      min: [1, 'Stress level must be at least 1'],
      max: [10, 'Stress level cannot exceed 10']
    },
    stressAfter: {
      type: Number,
      min: [1, 'Stress level must be at least 1'],
      max: [10, 'Stress level cannot exceed 10']
    },
    overallSatisfaction: {
      type: Number,
      min: [1, 'Satisfaction must be at least 1'],
      max: [5, 'Satisfaction cannot exceed 5']
    },
    wouldRecommend: {
      type: Boolean,
      default: null
    }
  },
  sessionNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Session notes cannot exceed 1000 characters']
  },
  challenges: [{
    type: String,
    trim: true,
    maxlength: [200, 'Challenge description cannot exceed 200 characters']
  }],
  achievements: [{
    type: String,
    trim: true,
    maxlength: [200, 'Achievement description cannot exceed 200 characters']
  }],
  injuries: [{
    bodyPart: {
      type: String,
      required: true,
      trim: true,
      maxlength: [50, 'Body part cannot exceed 50 characters']
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: [200, 'Injury description cannot exceed 200 characters']
    },
    severity: {
      type: String,
      enum: ['minor', 'moderate', 'severe'],
      required: true
    }
  }],
  sessionType: {
    type: String,
    enum: ['guided', 'self-practice', 'class', 'workshop'],
    default: 'self-practice'
  },
  instructor: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Instructor name cannot exceed 100 characters']
    },
    style: {
      type: String,
      trim: true,
      maxlength: [50, 'Instructor style cannot exceed 50 characters']
    }
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  isCompleted: {
    type: Boolean,
    required: [true, 'Completion status is required'],
    default: true
  },
  isAbandoned: {
    type: Boolean,
    default: false
  },
  abandonReason: {
    type: String,
    trim: true,
    maxlength: [200, 'Abandon reason cannot exceed 200 characters']
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  },
  toObject: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

// Virtual for session duration in minutes
sessionSchema.virtual('durationInMinutes').get(function() {
  return Math.round(this.duration / 60);
});

// Virtual for completion rate
sessionSchema.virtual('completionRate').get(function() {
  if (this.totalPoses === 0) return 0;
  return Math.round((this.completedPosesCount / this.totalPoses) * 100);
});

// Virtual for energy improvement
sessionSchema.virtual('energyImprovement').get(function() {
  if (!this.userExperience.energyBefore || !this.userExperience.energyAfter) return null;
  return this.userExperience.energyAfter - this.userExperience.energyBefore;
});

// Virtual for stress reduction
sessionSchema.virtual('stressReduction').get(function() {
  if (!this.userExperience.stressBefore || !this.userExperience.stressAfter) return null;
  return this.userExperience.stressBefore - this.userExperience.stressAfter;
});

// Virtual for session date formatted
sessionSchema.virtual('sessionDateFormatted').get(function() {
  return this.sessionDate.toISOString().split('T')[0];
});

// Pre-save middleware to calculate derived fields
sessionSchema.pre('save', function(next) {
  // Calculate completion counts and percentage
  if (this.completedPoses && this.completedPoses.length > 0) {
    this.completedPosesCount = this.completedPoses.filter(pose => pose.completed).length;
    this.skippedPosesCount = this.completedPoses.filter(pose => pose.skipped).length;
    
    if (this.totalPoses > 0) {
      this.completionPercentage = Math.round((this.completedPosesCount / this.totalPoses) * 100);
    }
  }
  
  // Calculate session duration if end time is provided
  if (this.endTime && this.startTime) {
    this.duration = Math.round((this.endTime - this.startTime) / 1000); // Duration in seconds
  }
  
  // Set completion status based on poses
  if (this.completionPercentage >= 80) {
    this.isCompleted = true;
    this.isAbandoned = false;
  } else if (this.completionPercentage < 50) {
    this.isAbandoned = true;
    this.isCompleted = false;
  }
  
  next();
});

// Ensure virtuals are included in JSON output
sessionSchema.set('toJSON', { virtuals: true });
sessionSchema.set('toObject', { virtuals: true });

// Indexes for better query performance
sessionSchema.index({ userId: 1, sessionDate: -1 });
sessionSchema.index({ sequenceId: 1 });
sessionSchema.index({ sessionDate: -1 });
sessionSchema.index({ difficulty: 1 });
sessionSchema.index({ focus: 1 });
sessionSchema.index({ isCompleted: 1 });
sessionSchema.index({ isAbandoned: 1 });
sessionSchema.index({ completionPercentage: -1 });
sessionSchema.index({ 'userExperience.overallSatisfaction': -1 });
sessionSchema.index({ duration: -1 });
sessionSchema.index({ tags: 1 });

// Compound indexes for common queries
sessionSchema.index({ userId: 1, isCompleted: 1, sessionDate: -1 });
sessionSchema.index({ userId: 1, difficulty: 1, sessionDate: -1 });
sessionSchema.index({ userId: 1, focus: 1, sessionDate: -1 });

const Session = mongoose.model('Session', sessionSchema);

module.exports = Session;