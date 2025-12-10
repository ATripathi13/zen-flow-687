const mongoose = require('mongoose');

const poseSchema = new mongoose.Schema({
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
    min: [1, 'Duration must be at least 1 second'],
    max: [300, 'Duration cannot exceed 300 seconds']
  },
  instructions: {
    type: String,
    trim: true,
    maxlength: [1000, 'Instructions cannot exceed 1000 characters']
  },
  modifications: [{
    type: String,
    trim: true,
    maxlength: [500, 'Modification cannot exceed 500 characters']
  }],
  benefits: [{
    type: String,
    trim: true,
    maxlength: [200, 'Benefit cannot exceed 200 characters']
  }],
  imageUrl: {
    type: String,
    match: [/^https?:\/\/.+/, 'Image URL must be a valid HTTP/HTTPS URL']
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  category: {
    type: String,
    enum: ['standing', 'seated', 'backbend', 'forward-fold', 'twist', 'inversion', 'arm-balance', 'hip-opener', 'core', 'relaxation'],
    required: [true, 'Pose category is required']
  },
  breathCount: {
    type: Number,
    min: [1, 'Breath count must be at least 1'],
    max: [20, 'Breath count cannot exceed 20']
  }
}, { _id: false });

const asanaSequenceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Sequence title is required'],
    trim: true,
    maxlength: [150, 'Title cannot exceed 150 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  dayOfWeek: {
    type: Number,
    required: [true, 'Day of week is required'],
    min: [0, 'Day of week must be between 0-6 (Sunday-Saturday)'],
    max: [6, 'Day of week must be between 0-6 (Sunday-Saturday)']
  },
  weekNumber: {
    type: Number,
    required: [true, 'Week number is required'],
    min: [1, 'Week number must be at least 1'],
    max: [53, 'Week number cannot exceed 53']
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [2020, 'Year must be 2020 or later'],
    max: [2050, 'Year cannot exceed 2050']
  },
  poses: {
    type: [poseSchema],
    required: [true, 'At least one pose is required'],
    validate: {
      validator: function(poses) {
        return poses && poses.length > 0;
      },
      message: 'Sequence must contain at least one pose'
    }
  },
  totalDuration: {
    type: Number,
    required: [true, 'Total duration is required'],
    min: [1, 'Total duration must be at least 1 minute']
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'mixed'],
    default: 'beginner'
  },
  focus: {
    type: [String],
    enum: ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding'],
    default: ['mindfulness']
  },
  equipment: [{
    type: String,
    trim: true,
    maxlength: [50, 'Equipment name cannot exceed 50 characters']
  }],
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  instructor: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Instructor name cannot exceed 100 characters']
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Instructor bio cannot exceed 500 characters']
    },
    certifications: [{
      type: String,
      trim: true,
      maxlength: [100, 'Certification cannot exceed 100 characters']
    }]
  },
  preparationNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Preparation notes cannot exceed 500 characters']
  },
  cooldownNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Cooldown notes cannot exceed 500 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator is required']
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  practiceCount: {
    type: Number,
    default: 0,
    min: [0, 'Practice count cannot be negative']
  },
  averageRating: {
    type: Number,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5'],
    default: 0
  },
  ratingCount: {
    type: Number,
    default: 0,
    min: [0, 'Rating count cannot be negative']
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

// Virtual for day name
asanaSequenceSchema.virtual('dayName').get(function() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[this.dayOfWeek];
});

// Virtual for week date range
asanaSequenceSchema.virtual('weekDateRange').get(function() {
  const year = this.year;
  const week = this.weekNumber;
  
  // Calculate first day of the year
  const firstDayOfYear = new Date(year, 0, 1);
  const daysToAdd = (week - 1) * 7;
  
  // Find Monday of the specified week
  const monday = new Date(firstDayOfYear.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  const sunday = new Date(monday.getTime() + 6 * 24 * 60 * 60 * 1000);
  
  return {
    start: monday.toISOString().split('T')[0],
    end: sunday.toISOString().split('T')[0]
  };
});

// Virtual for total poses count
asanaSequenceSchema.virtual('poseCount').get(function() {
  return this.poses ? this.poses.length : 0;
});

// Pre-save middleware to calculate total duration
asanaSequenceSchema.pre('save', function(next) {
  if (this.poses && this.poses.length > 0) {
    this.totalDuration = this.poses.reduce((total, pose) => total + pose.duration, 0);
    
    // Calculate average difficulty
    const difficulties = this.poses.map(pose => pose.difficulty);
    const uniqueDifficulties = [...new Set(difficulties)];
    
    if (uniqueDifficulties.length === 1) {
      this.difficulty = uniqueDifficulties[0];
    } else {
      this.difficulty = 'mixed';
    }
  }
  next();
});

// Ensure virtuals are included in JSON output
asanaSequenceSchema.set('toJSON', { virtuals: true });
asanaSequenceSchema.set('toObject', { virtuals: true });

// Indexes for better query performance
asanaSequenceSchema.index({ year: 1, weekNumber: 1, dayOfWeek: 1 });
asanaSequenceSchema.index({ difficulty: 1 });
asanaSequenceSchema.index({ focus: 1 });
asanaSequenceSchema.index({ tags: 1 });
asanaSequenceSchema.index({ isActive: 1 });
asanaSequenceSchema.index({ createdAt: -1 });
asanaSequenceSchema.index({ averageRating: -1 });
asanaSequenceSchema.index({ practiceCount: -1 });

// Compound index for weekly queries
asanaSequenceSchema.index({ year: 1, weekNumber: 1, isActive: 1 });

const AsanaSequence = mongoose.model('AsanaSequence', asanaSequenceSchema);

module.exports = AsanaSequence;