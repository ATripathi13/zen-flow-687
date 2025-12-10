const mongoose = require('mongoose');

const streakEntrySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Date is required'],
    validate: {
      validator: function(value) {
        return value <= new Date();
      },
      message: 'Date cannot be in the future'
    }
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: [true, 'Session ID is required']
  },
  sessionDuration: {
    type: Number,
    required: [true, 'Session duration is required'],
    min: [1, 'Session duration must be at least 1 second']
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
    required: [true, 'Difficulty is required']
  },
  focus: {
    type: [String],
    enum: ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding'],
    required: [true, 'Focus is required']
  },
  satisfactionRating: {
    type: Number,
    min: [1, 'Satisfaction rating must be at least 1'],
    max: [5, 'Satisfaction rating cannot exceed 5']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [200, 'Notes cannot exceed 200 characters']
  }
}, { _id: false });

const streakMilestoneSchema = new mongoose.Schema({
  streakLength: {
    type: Number,
    required: [true, 'Streak length is required'],
    min: [1, 'Streak length must be at least 1']
  },
  achievedDate: {
    type: Date,
    required: [true, 'Achievement date is required'],
    default: Date.now
  },
  title: {
    type: String,
    required: [true, 'Milestone title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [250, 'Description cannot exceed 250 characters']
  },
  badge: {
    type: String,
    trim: true,
    maxlength: [50, 'Badge name cannot exceed 50 characters']
  },
  isSpecial: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const streakSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  currentStreak: {
    type: Number,
    required: [true, 'Current streak is required'],
    default: 0,
    min: [0, 'Current streak cannot be negative']
  },
  longestStreak: {
    type: Number,
    required: [true, 'Longest streak is required'],
    default: 0,
    min: [0, 'Longest streak cannot be negative']
  },
  totalSessions: {
    type: Number,
    required: [true, 'Total sessions is required'],
    default: 0,
    min: [0, 'Total sessions cannot be negative']
  },
  totalPracticeTime: {
    type: Number,
    required: [true, 'Total practice time is required'],
    default: 0,
    min: [0, 'Total practice time cannot be negative']
  },
  currentStreakStartDate: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value <= new Date();
      },
      message: 'Current streak start date cannot be in the future'
    }
  },
  currentStreakEndDate: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value <= new Date();
      },
      message: 'Current streak end date cannot be in the future'
    }
  },
  longestStreakStartDate: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value <= new Date();
      },
      message: 'Longest streak start date cannot be in the future'
    }
  },
  longestStreakEndDate: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value <= new Date();
      },
      message: 'Longest streak end date cannot be in the future'
    }
  },
  lastPracticeDate: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value <= new Date();
      },
      message: 'Last practice date cannot be in the future'
    }
  },
  streakEntries: {
    type: [streakEntrySchema],
    default: [],
    validate: {
      validator: function(entries) {
        if (entries.length === 0) return true;
        // Check for duplicate dates
        const dates = entries.map(entry => entry.date.toDateString());
        return dates.length === new Set(dates).size;
      },
      message: 'Streak entries cannot have duplicate dates'
    }
  },
  milestones: {
    type: [streakMilestoneSchema],
    default: []
  },
  streakFreeze: {
    isActive: {
      type: Boolean,
      default: false
    },
    freezeDate: {
      type: Date,
      validate: {
        validator: function(value) {
          return !value || value <= new Date();
        },
        message: 'Freeze date cannot be in the future'
      }
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [200, 'Freeze reason cannot exceed 200 characters']
    },
    freezesUsed: {
      type: Number,
      default: 0,
      min: [0, 'Freezes used cannot be negative']
    },
    maxFreezesPerMonth: {
      type: Number,
      default: 2,
      min: [0, 'Max freezes per month cannot be negative']
    }
  },
  statistics: {
    averageSessionDuration: {
      type: Number,
      default: 0,
      min: [0, 'Average session duration cannot be negative']
    },
    averageCompletionRate: {
      type: Number,
      default: 0,
      min: [0, 'Average completion rate cannot be negative'],
      max: [100, 'Average completion rate cannot exceed 100']
    },
    favoriteTime: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'night', ''],
      default: ''
    },
    favoriteDifficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'mixed', ''],
      default: ''
    },
    favoriteFocus: {
      type: String,
      enum: ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding', ''],
      default: ''
    },
    consistencyScore: {
      type: Number,
      default: 0,
      min: [0, 'Consistency score cannot be negative'],
      max: [100, 'Consistency score cannot exceed 100']
    },
    weeklyGoal: {
      type: Number,
      default: 3,
      min: [1, 'Weekly goal must be at least 1'],
      max: [7, 'Weekly goal cannot exceed 7']
    },
    weeklyProgress: {
      type: Number,
      default: 0,
      min: [0, 'Weekly progress cannot be negative']
    }
  },
  achievements: [{
    type: {
      type: String,
      required: [true, 'Achievement type is required'],
      enum: ['streak', 'duration', 'consistency', 'milestone', 'focus', 'difficulty']
    },
    name: {
      type: String,
      required: [true, 'Achievement name is required'],
      trim: true,
      maxlength: [100, 'Achievement name cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [250, 'Achievement description cannot exceed 250 characters']
    },
    badge: {
      type: String,
      trim: true,
      maxlength: [50, 'Badge name cannot exceed 50 characters']
    },
    achievedDate: {
      type: Date,
      required: [true, 'Achievement date is required'],
      default: Date.now
    },
    value: {
      type: Number,
      min: [0, 'Achievement value cannot be negative']
    },
    isRare: {
      type: Boolean,
      default: false
    }
  }],
  preferences: {
    notifications: {
      streakReminder: {
        type: Boolean,
        default: true
      },
      milestoneAlert: {
        type: Boolean,
        default: true
      },
      weeklyReport: {
        type: Boolean,
        default: true
      },
      motivationalMessage: {
        type: Boolean,
        default: true
      }
    },
    privacy: {
      shareStreak: {
        type: Boolean,
        default: false
      },
      shareAchievements: {
        type: Boolean,
        default: false
      },
      shareProgress: {
        type: Boolean,
        default: false
      }
    }
  },
  isActive: {
    type: Boolean,
    default: true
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

// Virtual for streak status
streakSchema.virtual('streakStatus').get(function() {
  if (!this.lastPracticeDate) return 'inactive';
  
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const lastPractice = new Date(this.lastPracticeDate);
  lastPractice.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  yesterday.setHours(0, 0, 0, 0);
  
  if (lastPractice.getTime() === today.getTime()) {
    return 'active';
  } else if (lastPractice.getTime() === yesterday.getTime()) {
    return 'at-risk';
  } else {
    return 'broken';
  }
});

// Virtual for days until next milestone
streakSchema.virtual('daysToNextMilestone').get(function() {
  const milestoneTargets = [7, 14, 30, 50, 100, 200, 365, 500, 750, 1000];
  const nextTarget = milestoneTargets.find(target => target > this.currentStreak);
  return nextTarget ? nextTarget - this.currentStreak : null;
});

// Virtual for current streak duration in days
streakSchema.virtual('currentStreakDuration').get(function() {
  if (!this.currentStreakStartDate || !this.currentStreakEndDate) return null;
  
  const start = new Date(this.currentStreakStartDate);
  const end = new Date(this.currentStreakEndDate);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for longest streak duration in days
streakSchema.virtual('longestStreakDuration').get(function() {
  if (!this.longestStreakStartDate || !this.longestStreakEndDate) return null;
  
  const start = new Date(this.longestStreakStartDate);
  const end = new Date(this.longestStreakEndDate);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for total practice time formatted
streakSchema.virtual('totalPracticeTimeFormatted').get(function() {
  const totalSeconds = this.totalPracticeTime;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
});

// Virtual for weekly progress percentage
streakSchema.virtual('weeklyProgressPercentage').get(function() {
  if (!this.statistics.weeklyGoal || this.statistics.weeklyGoal === 0) return 0;
  return Math.min(Math.round((this.statistics.weeklyProgress / this.statistics.weeklyGoal) * 100), 100);
});

// Pre-save middleware to update statistics
streakSchema.pre('save', function(next) {
  // Update longest streak if current is longer
  if (this.currentStreak > this.longestStreak) {
    this.longestStreak = this.currentStreak;
    this.longestStreakStartDate = this.currentStreakStartDate;
    this.longestStreakEndDate = this.currentStreakEndDate;
  }
  
  // Calculate statistics from streak entries
  if (this.streakEntries && this.streakEntries.length > 0) {
    this.totalSessions = this.streakEntries.length;
    this.totalPracticeTime = this.streakEntries.reduce((sum, entry) => sum + entry.sessionDuration, 0);
    
    // Calculate averages
    this.statistics.averageSessionDuration = Math.round(this.totalPracticeTime / this.totalSessions);
    this.statistics.averageCompletionRate = Math.round(
      this.streakEntries.reduce((sum, entry) => sum + entry.completionPercentage, 0) / this.totalSessions
    );
    
    // Calculate consistency score (percentage of days with practice in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentEntries = this.streakEntries.filter(entry => entry.date >= thirtyDaysAgo);
    this.statistics.consistencyScore = Math.min(Math.round((recentEntries.length / 30) * 100), 100);
    
    // Update weekly progress
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    this.statistics.weeklyProgress = this.streakEntries.filter(entry => entry.date >= weekStart).length;
  }
  
  next();
});

// Method to add a new session to streak
streakSchema.methods.addSession = function(sessionData) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Check if session already exists for today
  const existingEntry = this.streakEntries.find(entry => {
    const entryDate = new Date(entry.date);
    entryDate.setHours(0, 0, 0, 0);
    return entryDate.getTime() === today.getTime();
  });
  
  if (existingEntry) {
    // Update existing entry with better session if applicable
    if (sessionData.completionPercentage > existingEntry.completionPercentage) {
      Object.assign(existingEntry, sessionData);
    }
  } else {
    // Add new entry
    this.streakEntries.push({
      date: today,
      ...sessionData
    });
    
    // Update streak logic
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (!this.lastPracticeDate) {
      // First session
      this.currentStreak = 1;
      this.currentStreakStartDate = today;
    } else {
      const lastPractice = new Date(this.lastPracticeDate);
      lastPractice.setHours(0, 0, 0, 0);
      
      if (lastPractice.getTime() === yesterday.getTime()) {
        // Consecutive day
        this.currentStreak += 1;
      } else if (lastPractice.getTime() < yesterday.getTime()) {
        // Streak broken, start new
        this.currentStreak = 1;
        this.currentStreakStartDate = today;
      }
      // Same day sessions don't change streak count
    }
    
    this.lastPracticeDate = today;
    this.currentStreakEndDate = today;
  }
};

// Method to check and award milestones
streakSchema.methods.checkMilestones = function() {
  const milestoneTargets = [
    { streak: 7, title: '7-Day Warrior', description: 'Completed 7 consecutive days', badge: 'week-warrior' },
    { streak: 14, title: 'Two-Week Champion', description: 'Maintained practice for 2 weeks', badge: 'fortnight-champion' },
    { streak: 30, title: 'Monthly Master', description: '30 days of consistent practice', badge: 'monthly-master', isSpecial: true },
    { streak: 50, title: 'Halfway Hero', description: 'Reached the 50-day milestone', badge: 'halfway-hero' },
    { streak: 100, title: 'Century Achiever', description: '100 days of dedication', badge: 'century-achiever', isSpecial: true },
    { streak: 200, title: 'Persistence Pro', description: '200 days of unwavering commitment', badge: 'persistence-pro' },
    { streak: 365, title: 'Year-Long Yogi', description: 'A full year of practice', badge: 'year-yogi', isSpecial: true }
  ];
  
  const newMilestones = [];
  
  milestoneTargets.forEach(target => {
    if (this.currentStreak >= target.streak) {
      const existingMilestone = this.milestones.find(m => m.streakLength === target.streak);
      if (!existingMilestone) {
        const milestone = {
          streakLength: target.streak,
          title: target.title,
          description: target.description,
          badge: target.badge,
          isSpecial: target.isSpecial || false,
          achievedDate: new Date()
        };
        this.milestones.push(milestone);
        newMilestones.push(milestone);
      }
    }
  });
  
  return newMilestones;
};

// Ensure virtuals are included in JSON output
streakSchema.set('toJSON', { virtuals: true });
streakSchema.set('toObject', { virtuals: true });

// Indexes for better query performance
streakSchema.index({ userId: 1 }, { unique: true });
streakSchema.index({ currentStreak: -1 });
streakSchema.index({ longestStreak: -1 });
streakSchema.index({ lastPracticeDate: -1 });
streakSchema.index({ 'streakEntries.date': -1 });
streakSchema.index({ isActive: 1 });
streakSchema.index({ createdAt: -1 });

const Streak = mongoose.model('Streak', streakSchema);

module.exports = Streak;