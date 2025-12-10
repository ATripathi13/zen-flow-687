const Streak = require('../models/StreakModel');
const Session = require('../models/SessionModel');

/**
 * Get current streak data
 * @description Retrieves user's current streak information, statistics, and milestones
 * @route GET /api/streak
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getCurrentStreak = async (req, res, next) => {
  try {
    // TODO: Extract user ID from JWT token or session
    const userId = req.query.userId || req.user?.id || '507f1f77bcf86cd799439011';
    
    // Validate user ID format
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format',
        message: 'Please provide a valid user ID',
        timestamp: new Date().toISOString()
      });
    }

    // Extract query parameters for additional data
    const includeEntries = req.query.includeEntries === 'true';
    const entriesLimit = parseInt(req.query.entriesLimit) || 30;
    const includeMilestones = req.query.includeMilestones !== 'false'; // Default true
    const includeAchievements = req.query.includeAchievements !== 'false'; // Default true

    // Find or create streak data for user
    let streak = await Streak.findOne({ userId: userId })
      .populate('userId', 'username firstName lastName')
      .lean();

    // If no streak data exists, create initial data
    if (!streak) {
      const newStreak = new Streak({
        userId: userId,
        currentStreak: 0,
        longestStreak: 0,
        totalSessions: 0,
        totalPracticeTime: 0,
        streakEntries: [],
        milestones: [],
        achievements: []
      });
      
      streak = await newStreak.save();
      streak = await Streak.findById(streak._id).populate('userId', 'username firstName lastName').lean();
    }

    // Calculate current date info
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Determine streak status
    let streakStatus = 'inactive';
    let daysSinceLastPractice = null;
    
    if (streak.lastPracticeDate) {
      const lastPractice = new Date(streak.lastPracticeDate);
      const diffTime = today - lastPractice;
      daysSinceLastPractice = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (daysSinceLastPractice === 0) {
        streakStatus = 'active';
      } else if (daysSinceLastPractice === 1) {
        streakStatus = 'at-risk';
      } else {
        streakStatus = 'broken';
      }
    }

    // Calculate next milestone
    const milestoneTargets = [7, 14, 30, 50, 100, 200, 365, 500, 750, 1000];
    const nextMilestone = milestoneTargets.find(target => target > streak.currentStreak);
    const daysToNextMilestone = nextMilestone ? nextMilestone - streak.currentStreak : null;

    // Calculate week progress
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weeklyProgress = streak.streakEntries ? 
      streak.streakEntries.filter(entry => new Date(entry.date) >= weekStart).length : 0;
    
    const weeklyGoal = streak.statistics?.weeklyGoal || 3;
    const weeklyProgressPercentage = Math.min(Math.round((weeklyProgress / weeklyGoal) * 100), 100);

    // Calculate monthly progress
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyProgress = streak.streakEntries ?
      streak.streakEntries.filter(entry => new Date(entry.date) >= monthStart).length : 0;

    // Get recent streak entries if requested
    let recentEntries = [];
    if (includeEntries && streak.streakEntries) {
      recentEntries = streak.streakEntries
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, entriesLimit)
        .map(entry => ({
          date: entry.date,
          dateFormatted: new Date(entry.date).toISOString().split('T')[0],
          sessionId: entry.sessionId,
          sessionDuration: entry.sessionDuration,
          sessionDurationFormatted: `${Math.floor(entry.sessionDuration / 60)}m ${entry.sessionDuration % 60}s`,
          completionPercentage: entry.completionPercentage,
          difficulty: entry.difficulty,
          focus: entry.focus,
          satisfactionRating: entry.satisfactionRating,
          notes: entry.notes
        }));
    }

    // Get milestones if requested
    let milestones = [];
    if (includeMilestones && streak.milestones) {
      milestones = streak.milestones
        .sort((a, b) => b.streakLength - a.streakLength)
        .map(milestone => ({
          streakLength: milestone.streakLength,
          title: milestone.title,
          description: milestone.description,
          badge: milestone.badge,
          achievedDate: milestone.achievedDate,
          achievedDateFormatted: new Date(milestone.achievedDate).toISOString().split('T')[0],
          isSpecial: milestone.isSpecial
        }));
    }

    // Get achievements if requested
    let achievements = [];
    if (includeAchievements && streak.achievements) {
      achievements = streak.achievements
        .sort((a, b) => new Date(b.achievedDate) - new Date(a.achievedDate))
        .map(achievement => ({
          type: achievement.type,
          name: achievement.name,
          description: achievement.description,
          badge: achievement.badge,
          achievedDate: achievement.achievedDate,
          achievedDateFormatted: new Date(achievement.achievedDate).toISOString().split('T')[0],
          value: achievement.value,
          isRare: achievement.isRare
        }));
    }

    // Calculate additional statistics
    const stats = {
      current: {
        streak: streak.currentStreak,
        streakStartDate: streak.currentStreakStartDate,
        streakStartDateFormatted: streak.currentStreakStartDate ? 
          new Date(streak.currentStreakStartDate).toISOString().split('T')[0] : null,
        status: streakStatus,
        daysSinceLastPractice: daysSinceLastPractice
      },
      allTime: {
        longestStreak: streak.longestStreak,
        longestStreakStartDate: streak.longestStreakStartDate,
        longestStreakStartDateFormatted: streak.longestStreakStartDate ?
          new Date(streak.longestStreakStartDate).toISOString().split('T')[0] : null,
        longestStreakEndDate: streak.longestStreakEndDate,
        longestStreakEndDateFormatted: streak.longestStreakEndDate ?
          new Date(streak.longestStreakEndDate).toISOString().split('T')[0] : null,
        totalSessions: streak.totalSessions,
        totalPracticeTime: streak.totalPracticeTime,
        totalPracticeTimeFormatted: (() => {
          const totalSeconds = streak.totalPracticeTime;
          const hours = Math.floor(totalSeconds / 3600);
          const minutes = Math.floor((totalSeconds % 3600) / 60);
          return `${hours}h ${minutes}m`;
        })(),
        averageSessionDuration: streak.statistics?.averageSessionDuration || 0,
        averageSessionDurationFormatted: (() => {
          const avgSeconds = streak.statistics?.averageSessionDuration || 0;
          return `${Math.floor(avgSeconds / 60)}m ${avgSeconds % 60}s`;
        })(),
        averageCompletionRate: streak.statistics?.averageCompletionRate || 0,
        consistencyScore: streak.statistics?.consistencyScore || 0
      },
      goals: {
        weekly: {
          goal: weeklyGoal,
          progress: weeklyProgress,
          progressPercentage: weeklyProgressPercentage,
          remaining: Math.max(0, weeklyGoal - weeklyProgress),
          isComplete: weeklyProgress >= weeklyGoal
        },
        monthly: {
          progress: monthlyProgress,
          daysInMonth: new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(),
          progressPercentage: Math.round((monthlyProgress / new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()) * 100)
        }
      },
      milestones: {
        next: nextMilestone ? {
          target: nextMilestone,
          daysRemaining: daysToNextMilestone,
          progressPercentage: Math.round((streak.currentStreak / nextMilestone) * 100)
        } : null,
        achieved: milestones.length,
        specialAchieved: milestones.filter(m => m.isSpecial).length
      },
      preferences: {
        favoriteTime: streak.statistics?.favoriteTime || null,
        favoriteDifficulty: streak.statistics?.favoriteDifficulty || null,
        favoriteFocus: streak.statistics?.favoriteFocus || null
      },
      streakFreeze: {
        isActive: streak.streakFreeze?.isActive || false,
        freezeDate: streak.streakFreeze?.freezeDate || null,
        freezesUsed: streak.streakFreeze?.freezesUsed || 0,
        maxFreezesPerMonth: streak.streakFreeze?.maxFreezesPerMonth || 2,
        freezesRemaining: Math.max(0, (streak.streakFreeze?.maxFreezesPerMonth || 2) - (streak.streakFreeze?.freezesUsed || 0))
      }
    };

    // Generate motivational message
    const motivationalMessage = (() => {
      if (streakStatus === 'active') {
        if (streak.currentStreak >= 100) return "🌟 Incredible dedication! You're a true yoga master!";
        if (streak.currentStreak >= 30) return "🔥 Amazing consistency! You're on fire!";
        if (streak.currentStreak >= 7) return "💪 Great job maintaining your practice!";
        return "✨ Keep up the wonderful work!";
      } else if (streakStatus === 'at-risk') {
        return "⚠️ Don't let your streak slip away! Time for today's practice.";
      } else if (streakStatus === 'broken') {
        return "🌱 Every day is a fresh start. Begin your new streak today!";
      } else {
        return "🧘 Start your yoga journey today and build an amazing streak!";
      }
    })();

    // Prepare response data
    const responseData = {
      id: streak._id,
      userId: streak.userId,
      lastPracticeDate: streak.lastPracticeDate,
      lastPracticeDateFormatted: streak.lastPracticeDate ?
        new Date(streak.lastPracticeDate).toISOString().split('T')[0] : null,
      statistics: stats,
      motivationalMessage,
      isActive: streak.isActive,
      createdAt: streak.createdAt,
      updatedAt: streak.updatedAt
    };

    // Add optional data if requested
    if (includeEntries) {
      responseData.recentEntries = recentEntries;
    }
    
    if (includeMilestones) {
      responseData.milestones = milestones;
    }
    
    if (includeAchievements) {
      responseData.achievements = achievements;
    }

    // Send successful response
    res.status(200).json({
      success: true,
      message: 'Streak data retrieved successfully',
      data: responseData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching streak data:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid query parameter',
        message: 'One or more query parameters have invalid values',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

/**
 * Update streak data after session
 * @description Updates streak information after a yoga session is completed
 * @route POST /api/streak
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const updateStreak = async (req, res, next) => {
  try {
    // TODO: Extract user ID from JWT token or session
    const userId = req.body.userId || req.user?.id;
    
    // Validate user ID
    if (!userId || !userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing user ID',
        message: 'A valid user ID is required to update streak data',
        timestamp: new Date().toISOString()
      });
    }

    // Extract session data from request body
    const {
      sessionId,
      sessionDate,
      sessionDuration,
      completionPercentage,
      difficulty,
      focus,
      satisfactionRating,
      notes,
      totalPoses,
      completedPoses,
      skippedPoses,
      modifiedPoses,
      achievements,
      challenges,
      injuries,
      environment
    } = req.body;

    // Validate required fields
    if (!sessionId || sessionDuration === undefined || completionPercentage === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'sessionId, sessionDuration, and completionPercentage are required',
        requiredFields: ['sessionId', 'sessionDuration', 'completionPercentage'],
        timestamp: new Date().toISOString()
      });
    }

    // Validate session ID format
    if (!sessionId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session ID format',
        message: 'Please provide a valid session ID',
        timestamp: new Date().toISOString()
      });
    }

    // Validate session data
    if (sessionDuration < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session duration',
        message: 'Session duration must be at least 1 second',
        timestamp: new Date().toISOString()
      });
    }

    if (completionPercentage < 0 || completionPercentage > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid completion percentage',
        message: 'Completion percentage must be between 0 and 100',
        timestamp: new Date().toISOString()
      });
    }

    if (satisfactionRating && (satisfactionRating < 1 || satisfactionRating > 5)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid satisfaction rating',
        message: 'Satisfaction rating must be between 1 and 5',
        timestamp: new Date().toISOString()
      });
    }

    // Validate difficulty if provided
    if (difficulty && !['beginner', 'intermediate', 'advanced', 'mixed'].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid difficulty level',
        message: 'Difficulty must be one of: beginner, intermediate, advanced, mixed',
        timestamp: new Date().toISOString()
      });
    }

    // Validate focus areas if provided
    const validFocusAreas = ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding'];
    if (focus && Array.isArray(focus)) {
      const invalidFocus = focus.filter(f => !validFocusAreas.includes(f));
      if (invalidFocus.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid focus areas',
          message: `Invalid focus areas: ${invalidFocus.join(', ')}`,
          validFocusAreas,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Parse session date or use current date
    const practiceDate = sessionDate ? new Date(sessionDate) : new Date();
    if (isNaN(practiceDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session date',
        message: 'Please provide a valid session date in ISO format',
        timestamp: new Date().toISOString()
      });
    }

    // Ensure session date is not in the future
    if (practiceDate > new Date()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session date',
        message: 'Session date cannot be in the future',
        timestamp: new Date().toISOString()
      });
    }

    // Find or create streak data for user
    let streak = await Streak.findOne({ userId: userId });
    
    if (!streak) {
      streak = new Streak({
        userId: userId,
        currentStreak: 0,
        longestStreak: 0,
        totalSessions: 0,
        totalPracticeTime: 0,
        streakEntries: [],
        milestones: [],
        achievements: [],
        statistics: {
          averageSessionDuration: 0,
          averageCompletionRate: 0,
          consistencyScore: 0,
          weeklyGoal: 3,
          weeklyProgress: 0
        }
      });
    }

    // Check if session already exists for this date
    const sessionDateOnly = new Date(practiceDate);
    sessionDateOnly.setHours(0, 0, 0, 0);
    
    const existingEntryIndex = streak.streakEntries.findIndex(entry => {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === sessionDateOnly.getTime();
    });

    // Prepare new session entry
    const sessionEntry = {
      date: sessionDateOnly,
      sessionId,
      sessionDuration,
      completionPercentage,
      difficulty: difficulty || 'beginner',
      focus: focus || ['mindfulness'],
      satisfactionRating: satisfactionRating || null,
      notes: notes || ''
    };

    // Track if this is a new streak day
    let isNewStreakDay = false;
    let previousStreak = streak.currentStreak;

    if (existingEntryIndex >= 0) {
      // Update existing entry if the new session is better (higher completion percentage)
      const existingEntry = streak.streakEntries[existingEntryIndex];
      if (completionPercentage > existingEntry.completionPercentage) {
        streak.streakEntries[existingEntryIndex] = sessionEntry;
      }
    } else {
      // Add new entry
      streak.streakEntries.push(sessionEntry);
      isNewStreakDay = true;
      
      // Update streak logic
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (!streak.lastPracticeDate) {
        // First session ever
        streak.currentStreak = 1;
        streak.currentStreakStartDate = sessionDateOnly;
      } else {
        const lastPractice = new Date(streak.lastPracticeDate);
        lastPractice.setHours(0, 0, 0, 0);
        
        if (sessionDateOnly.getTime() === today.getTime()) {
          // Session for today
          if (lastPractice.getTime() === yesterday.getTime()) {
            // Consecutive day - extend streak
            streak.currentStreak += 1;
          } else if (lastPractice.getTime() < yesterday.getTime()) {
            // Gap in streak - start new streak
            streak.currentStreak = 1;
            streak.currentStreakStartDate = sessionDateOnly;
          }
          // If lastPractice is today, streak count doesn't change
        } else if (sessionDateOnly.getTime() === yesterday.getTime()) {
          // Backfilling yesterday's session
          if (lastPractice.getTime() < yesterday.getTime()) {
            // This creates a new streak starting yesterday
            streak.currentStreak = 1;
            streak.currentStreakStartDate = sessionDateOnly;
          }
          // If already have today's practice, don't change current streak
        } else {
          // Session for an older date - handle historical data
          // For simplicity, treat as a new streak if it's the most recent date
          if (sessionDateOnly > lastPractice) {
            const daysDiff = Math.floor((sessionDateOnly - lastPractice) / (1000 * 60 * 60 * 24));
            if (daysDiff === 1) {
              streak.currentStreak += 1;
            } else {
              streak.currentStreak = 1;
              streak.currentStreakStartDate = sessionDateOnly;
            }
          }
        }
      }
      
      // Update last practice date if this session is more recent
      if (!streak.lastPracticeDate || sessionDateOnly >= new Date(streak.lastPracticeDate)) {
        streak.lastPracticeDate = sessionDateOnly;
        streak.currentStreakEndDate = sessionDateOnly;
      }
    }

    // Check for streak milestones and achievements
    const previousMilestoneCount = streak.milestones.length;
    const newMilestones = [];
    const newAchievements = [];

    // Milestone targets
    const milestoneTargets = [
      { streak: 3, title: '3-Day Start', description: 'Started your journey with 3 days', badge: 'starter', isSpecial: false },
      { streak: 7, title: '7-Day Warrior', description: 'Completed 7 consecutive days', badge: 'week-warrior', isSpecial: false },
      { streak: 14, title: 'Two-Week Champion', description: 'Maintained practice for 2 weeks', badge: 'fortnight-champion', isSpecial: false },
      { streak: 21, title: 'Habit Builder', description: '21 days - building lasting habits', badge: 'habit-builder', isSpecial: false },
      { streak: 30, title: 'Monthly Master', description: '30 days of consistent practice', badge: 'monthly-master', isSpecial: true },
      { streak: 50, title: 'Halfway Hero', description: 'Reached the 50-day milestone', badge: 'halfway-hero', isSpecial: false },
      { streak: 75, title: 'Dedication Dynamo', description: '75 days of unwavering commitment', badge: 'dedication-dynamo', isSpecial: false },
      { streak: 100, title: 'Century Achiever', description: '100 days of dedication', badge: 'century-achiever', isSpecial: true },
      { streak: 200, title: 'Persistence Pro', description: '200 days of unwavering commitment', badge: 'persistence-pro', isSpecial: false },
      { streak: 365, title: 'Year-Long Yogi', description: 'A full year of practice', badge: 'year-yogi', isSpecial: true }
    ];

    // Check for new milestones
    milestoneTargets.forEach(target => {
      if (streak.currentStreak >= target.streak) {
        const existingMilestone = streak.milestones.find(m => m.streakLength === target.streak);
        if (!existingMilestone) {
          const milestone = {
            streakLength: target.streak,
            title: target.title,
            description: target.description,
            badge: target.badge,
            isSpecial: target.isSpecial,
            achievedDate: new Date()
          };
          streak.milestones.push(milestone);
          newMilestones.push(milestone);
        }
      }
    });

    // Check for other achievements
    if (isNewStreakDay) {
      // Perfect completion achievement
      if (completionPercentage === 100 && !streak.achievements.find(a => a.name === 'Perfectionist' && a.type === 'completion')) {
        const achievement = {
          type: 'completion',
          name: 'Perfectionist',
          description: 'Completed a session with 100% completion rate',
          badge: 'perfectionist',
          achievedDate: new Date(),
          value: 100,
          isRare: false
        };
        streak.achievements.push(achievement);
        newAchievements.push(achievement);
      }

      // Long session achievement (60+ minutes)
      if (sessionDuration >= 3600 && !streak.achievements.find(a => a.name === 'Marathon Practitioner' && a.type === 'duration')) {
        const achievement = {
          type: 'duration',
          name: 'Marathon Practitioner',
          description: 'Completed a session lasting 60+ minutes',
          badge: 'marathon-practitioner',
          achievedDate: new Date(),
          value: sessionDuration,
          isRare: true
        };
        streak.achievements.push(achievement);
        newAchievements.push(achievement);
      }

      // High satisfaction achievement
      if (satisfactionRating === 5 && !streak.achievements.find(a => a.name === 'Blissful State' && a.type === 'satisfaction')) {
        const achievement = {
          type: 'satisfaction',
          name: 'Blissful State',
          description: 'Rated a session with maximum satisfaction',
          badge: 'blissful-state',
          achievedDate: new Date(),
          value: 5,
          isRare: false
        };
        streak.achievements.push(achievement);
        newAchievements.push(achievement);
      }
    }

    // Save updated streak data
    const updatedStreak = await streak.save();

    // Populate user data
    await updatedStreak.populate('userId', 'username firstName lastName');

    // Calculate improvement metrics
    const improvements = {
      streakGrowth: isNewStreakDay ? updatedStreak.currentStreak - previousStreak : 0,
      newPersonalBest: updatedStreak.currentStreak > updatedStreak.longestStreak,
      milestoneProgress: {
        achieved: newMilestones.length,
        next: (() => {
          const nextTarget = milestoneTargets.find(target => target.streak > updatedStreak.currentStreak);
          return nextTarget ? {
            target: nextTarget.streak,
            title: nextTarget.title,
            daysRemaining: nextTarget.streak - updatedStreak.currentStreak
          } : null;
        })()
      },
      weeklyProgress: (() => {
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        weekStart.setHours(0, 0, 0, 0);
        const thisWeekSessions = updatedStreak.streakEntries.filter(entry => new Date(entry.date) >= weekStart).length;
        const weeklyGoal = updatedStreak.statistics.weeklyGoal;
        return {
          current: thisWeekSessions,
          goal: weeklyGoal,
          percentage: Math.min(Math.round((thisWeekSessions / weeklyGoal) * 100), 100),
          isComplete: thisWeekSessions >= weeklyGoal
        };
      })()
    };

    // Generate contextual motivational message
    const motivationalMessage = (() => {
      if (newMilestones.length > 0) {
        const milestone = newMilestones[0];
        return `🎉 Milestone achieved! ${milestone.title} - ${milestone.description}`;
      }
      if (improvements.newPersonalBest) {
        return `🌟 New personal best! ${updatedStreak.currentStreak} days streak!`;
      }
      if (isNewStreakDay) {
        if (updatedStreak.currentStreak >= 30) return "🔥 You're absolutely crushing it! Keep the momentum!";
        if (updatedStreak.currentStreak >= 14) return "💪 Two weeks strong! You're building incredible habits!";
        if (updatedStreak.currentStreak >= 7) return "⭐ One week complete! You're on the right track!";
        return "✨ Great session! Keep building your practice!";
      }
      return "👏 Session logged! Every practice counts towards your journey!";
    })();

    // Prepare formatted response
    const formattedResponse = {
      id: updatedStreak._id,
      userId: updatedStreak.userId,
      streakData: {
        current: {
          streak: updatedStreak.currentStreak,
          startDate: updatedStreak.currentStreakStartDate,
          startDateFormatted: updatedStreak.currentStreakStartDate ?
            new Date(updatedStreak.currentStreakStartDate).toISOString().split('T')[0] : null,
          isNewDay: isNewStreakDay
        },
        allTime: {
          longestStreak: updatedStreak.longestStreak,
          totalSessions: updatedStreak.totalSessions,
          totalPracticeTime: updatedStreak.totalPracticeTime,
          totalPracticeTimeFormatted: (() => {
            const totalSeconds = updatedStreak.totalPracticeTime;
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            return `${hours}h ${minutes}m`;
          })()
        }
      },
      sessionData: {
        date: sessionDateOnly,
        dateFormatted: sessionDateOnly.toISOString().split('T')[0],
        duration: sessionDuration,
        durationFormatted: `${Math.floor(sessionDuration / 60)}m ${sessionDuration % 60}s`,
        completionPercentage,
        difficulty: difficulty || 'beginner',
        focus: focus || ['mindfulness'],
        satisfactionRating,
        wasUpdated: existingEntryIndex >= 0
      },
      improvements,
      newMilestones: newMilestones.map(m => ({
        streakLength: m.streakLength,
        title: m.title,
        description: m.description,
        badge: m.badge,
        isSpecial: m.isSpecial
      })),
      newAchievements: newAchievements.map(a => ({
        type: a.type,
        name: a.name,
        description: a.description,
        badge: a.badge,
        value: a.value,
        isRare: a.isRare
      })),
      motivationalMessage,
      lastPracticeDate: updatedStreak.lastPracticeDate,
      lastPracticeDateFormatted: updatedStreak.lastPracticeDate ?
        new Date(updatedStreak.lastPracticeDate).toISOString().split('T')[0] : null,
      updatedAt: updatedStreak.updatedAt
    };

    // Send successful response
    res.status(200).json({
      success: true,
      message: 'Streak data updated successfully',
      data: formattedResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error updating streak data:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Invalid streak update data',
        details: validationErrors,
        timestamp: new Date().toISOString()
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid data type',
        message: 'One or more fields have invalid data types',
        timestamp: new Date().toISOString()
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Duplicate entry',
        message: 'Streak data already exists for this user',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

/**
 * Update streak with new session (legacy endpoint)
 * @description Updates streak data when a new session is completed
 * @route POST /api/streak/update
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const updateStreakWithSession = async (req, res, next) => {
  try {
    const userId = req.body.userId || req.user?.id;
    const { sessionId, sessionDuration, completionPercentage, difficulty, focus, satisfactionRating, notes } = req.body;

    // Validate required fields
    if (!userId || !sessionId || !sessionDuration || completionPercentage === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'userId, sessionId, sessionDuration, and completionPercentage are required',
        timestamp: new Date().toISOString()
      });
    }

    // Validate user ID format
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format',
        message: 'Please provide a valid user ID',
        timestamp: new Date().toISOString()
      });
    }

    // Validate session ID format
    if (!sessionId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session ID format',
        message: 'Please provide a valid session ID',
        timestamp: new Date().toISOString()
      });
    }

    // Validate session data
    if (sessionDuration < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session duration',
        message: 'Session duration must be at least 1 second',
        timestamp: new Date().toISOString()
      });
    }

    if (completionPercentage < 0 || completionPercentage > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid completion percentage',
        message: 'Completion percentage must be between 0 and 100',
        timestamp: new Date().toISOString()
      });
    }

    if (satisfactionRating && (satisfactionRating < 1 || satisfactionRating > 5)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid satisfaction rating',
        message: 'Satisfaction rating must be between 1 and 5',
        timestamp: new Date().toISOString()
      });
    }

    // Find or create streak
    let streak = await Streak.findOne({ userId: userId });
    
    if (!streak) {
      streak = new Streak({
        userId: userId,
        currentStreak: 0,
        longestStreak: 0,
        totalSessions: 0,
        totalPracticeTime: 0,
        streakEntries: [],
        milestones: [],
        achievements: []
      });
    }

    // Add session to streak
    const sessionData = {
      sessionId,
      sessionDuration,
      completionPercentage,
      difficulty: difficulty || 'beginner',
      focus: focus || ['mindfulness'],
      satisfactionRating,
      notes: notes || ''
    };

    streak.addSession(sessionData);
    
    // Check for new milestones
    const newMilestones = streak.checkMilestones();
    
    // Save updated streak
    await streak.save();

    // Populate user data
    await streak.populate('userId', 'username firstName lastName');

    // Send response with updated streak and any new milestones
    res.status(200).json({
      success: true,
      message: 'Streak updated successfully',
      data: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        totalSessions: streak.totalSessions,
        newMilestones: newMilestones
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error updating streak:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Invalid streak update data',
        details: validationErrors,
        timestamp: new Date().toISOString()
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid data type',
        message: 'One or more fields have invalid data types',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

module.exports = {
  getCurrentStreak,
  updateStreak,
  updateStreakWithSession
};