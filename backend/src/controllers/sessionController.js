const Session = require('../models/SessionModel');
const AsanaSequence = require('../models/AsanaSequenceModel');

/**
 * Get session history
 * @description Retrieves user's completed yoga session history with filtering and pagination
 * @route GET /api/sessions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getSessionHistory = async (req, res, next) => {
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

    // Extract query parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'sessionDate';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const difficulty = req.query.difficulty;
    const focus = req.query.focus;
    const completionStatus = req.query.completed;
    const dateFrom = req.query.dateFrom;
    const dateTo = req.query.dateTo;
    const minDuration = parseInt(req.query.minDuration);
    const maxDuration = parseInt(req.query.maxDuration);
    const minRating = parseInt(req.query.minRating);
    const sessionType = req.query.sessionType;
    const includeAbandoned = req.query.includeAbandoned === 'true';

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid pagination parameters',
        message: 'Page must be >= 1 and limit must be between 1 and 100',
        timestamp: new Date().toISOString()
      });
    }

    // Build query object
    const query = { userId: userId };

    // Add optional filters
    if (!includeAbandoned) {
      query.isAbandoned = false;
    }

    if (completionStatus !== undefined) {
      query.isCompleted = completionStatus === 'true';
    }

    if (difficulty && ['beginner', 'intermediate', 'advanced', 'mixed'].includes(difficulty)) {
      query.difficulty = difficulty;
    }

    if (focus && ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding'].includes(focus)) {
      query.focus = { $in: [focus] };
    }

    if (sessionType && ['guided', 'self-practice', 'class', 'workshop'].includes(sessionType)) {
      query.sessionType = sessionType;
    }

    // Date range filter
    if (dateFrom || dateTo) {
      query.sessionDate = {};
      if (dateFrom) {
        const fromDate = new Date(dateFrom);
        if (isNaN(fromDate.getTime())) {
          return res.status(400).json({
            success: false,
            error: 'Invalid dateFrom format',
            message: 'Please provide dateFrom in YYYY-MM-DD format',
            timestamp: new Date().toISOString()
          });
        }
        query.sessionDate.$gte = fromDate;
      }
      if (dateTo) {
        const toDate = new Date(dateTo);
        if (isNaN(toDate.getTime())) {
          return res.status(400).json({
            success: false,
            error: 'Invalid dateTo format',
            message: 'Please provide dateTo in YYYY-MM-DD format',
            timestamp: new Date().toISOString()
          });
        }
        // Set to end of day
        toDate.setHours(23, 59, 59, 999);
        query.sessionDate.$lte = toDate;
      }
    }

    // Duration filters (in minutes)
    if (minDuration || maxDuration) {
      query.duration = {};
      if (minDuration) {
        query.duration.$gte = minDuration * 60; // Convert to seconds
      }
      if (maxDuration) {
        query.duration.$lte = maxDuration * 60; // Convert to seconds
      }
    }

    // Rating filter
    if (minRating) {
      query['userExperience.overallSatisfaction'] = { $gte: minRating };
    }

    // Build sort object
    const validSortFields = ['sessionDate', 'duration', 'completionPercentage', 'userExperience.overallSatisfaction', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'sessionDate';
    const sort = { [sortField]: sortOrder };

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute queries
    const [sessions, totalCount] = await Promise.all([
      Session.find(query)
        .populate('userId', 'username firstName lastName')
        .populate('sequenceId', 'title description difficulty focus')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean(),
      Session.countDocuments(query)
    ]);

    // Check if sessions exist
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No sessions found',
        message: 'No yoga sessions found matching the specified criteria',
        filters: {
          difficulty,
          focus,
          completionStatus,
          dateFrom,
          dateTo,
          minDuration,
          maxDuration,
          minRating,
          sessionType,
          includeAbandoned
        },
        timestamp: new Date().toISOString()
      });
    }

    // Format sessions with additional computed fields
    const formattedSessions = sessions.map(session => {
      // Calculate energy improvement
      const energyImprovement = session.userExperience?.energyBefore && session.userExperience?.energyAfter
        ? session.userExperience.energyAfter - session.userExperience.energyBefore
        : null;

      // Calculate stress reduction
      const stressReduction = session.userExperience?.stressBefore && session.userExperience?.stressAfter
        ? session.userExperience.stressBefore - session.userExperience.stressAfter
        : null;

      return {
        id: session._id,
        sequenceId: session.sequenceId,
        sequenceTitle: session.sequenceTitle,
        sessionDate: session.sessionDate,
        sessionDateFormatted: session.sessionDate.toISOString().split('T')[0],
        startTime: session.startTime,
        endTime: session.endTime,
        duration: session.duration,
        durationInMinutes: Math.round(session.duration / 60),
        durationFormatted: `${Math.floor(session.duration / 60)}m ${session.duration % 60}s`,
        plannedDuration: session.plannedDuration,
        plannedDurationInMinutes: Math.round(session.plannedDuration / 60),
        totalPoses: session.totalPoses,
        completedPosesCount: session.completedPosesCount,
        skippedPosesCount: session.skippedPosesCount,
        completionPercentage: session.completionPercentage,
        difficulty: session.difficulty,
        focus: session.focus,
        sessionType: session.sessionType,
        instructor: session.instructor,
        environment: session.environment,
        userExperience: {
          ...session.userExperience,
          energyImprovement,
          stressReduction
        },
        sessionNotes: session.sessionNotes,
        challenges: session.challenges,
        achievements: session.achievements,
        injuries: session.injuries,
        tags: session.tags,
        isCompleted: session.isCompleted,
        isAbandoned: session.isAbandoned,
        abandonReason: session.abandonReason,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt
      };
    });

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Calculate user statistics from current result set
    const stats = {
      totalSessions: totalCount,
      displayedSessions: formattedSessions.length,
      completedSessions: formattedSessions.filter(s => s.isCompleted).length,
      abandonedSessions: formattedSessions.filter(s => s.isAbandoned).length,
      averageCompletionRate: formattedSessions.length > 0 
        ? Math.round(formattedSessions.reduce((sum, s) => sum + s.completionPercentage, 0) / formattedSessions.length)
        : 0,
      totalPracticeTime: formattedSessions.reduce((sum, s) => sum + s.duration, 0),
      totalPracticeTimeFormatted: (() => {
        const totalSeconds = formattedSessions.reduce((sum, s) => sum + s.duration, 0);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
      })(),
      averageSessionDuration: formattedSessions.length > 0
        ? Math.round(formattedSessions.reduce((sum, s) => sum + s.duration, 0) / formattedSessions.length)
        : 0,
      averageSatisfaction: (() => {
        const ratingSessions = formattedSessions.filter(s => s.userExperience?.overallSatisfaction);
        return ratingSessions.length > 0
          ? Math.round((ratingSessions.reduce((sum, s) => sum + s.userExperience.overallSatisfaction, 0) / ratingSessions.length) * 10) / 10
          : 0;
      })(),
      difficultyDistribution: {
        beginner: formattedSessions.filter(s => s.difficulty === 'beginner').length,
        intermediate: formattedSessions.filter(s => s.difficulty === 'intermediate').length,
        advanced: formattedSessions.filter(s => s.difficulty === 'advanced').length,
        mixed: formattedSessions.filter(s => s.difficulty === 'mixed').length
      },
      sessionTypeDistribution: {
        'self-practice': formattedSessions.filter(s => s.sessionType === 'self-practice').length,
        guided: formattedSessions.filter(s => s.sessionType === 'guided').length,
        class: formattedSessions.filter(s => s.sessionType === 'class').length,
        workshop: formattedSessions.filter(s => s.sessionType === 'workshop').length
      },
      focusAreas: [...new Set(formattedSessions.flatMap(s => s.focus))],
      mostCommonTags: (() => {
        const tagCounts = {};
        formattedSessions.forEach(session => {
          session.tags?.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        });
        return Object.entries(tagCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([tag, count]) => ({ tag, count }));
      })()
    };

    // Send successful response
    res.status(200).json({
      success: true,
      message: 'Session history retrieved successfully',
      data: formattedSessions,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage,
        hasPrevPage,
        limit
      },
      statistics: stats,
      filters: {
        difficulty,
        focus,
        completionStatus,
        dateFrom,
        dateTo,
        minDuration,
        maxDuration,
        minRating,
        sessionType,
        includeAbandoned,
        sortBy: sortField,
        sortOrder: sortOrder === 1 ? 'asc' : 'desc'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching session history:', error);
    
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
 * Save a completed or abandoned session
 * @description Creates a new session record with completion data
 * @route POST /api/sessions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const saveSession = async (req, res, next) => {
  try {
    // TODO: Extract user ID from JWT token or session
    const userId = req.body.userId || req.user?.id;
    
    // Validate user ID
    if (!userId || !userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing user ID',
        message: 'A valid user ID is required to save a session',
        timestamp: new Date().toISOString()
      });
    }

    // Extract session data from request body
    const {
      sequenceId,
      sequenceTitle,
      sessionDate,
      startTime,
      endTime,
      plannedDuration,
      completedPoses,
      totalPoses,
      difficulty,
      focus,
      environment,
      userExperience,
      sessionNotes,
      challenges,
      achievements,
      injuries,
      sessionType,
      instructor,
      tags,
      abandonReason
    } = req.body;

    // Validate required fields
    if (!sequenceId || !sequenceTitle || !startTime || !completedPoses || !totalPoses) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'sequenceId, sequenceTitle, startTime, completedPoses, and totalPoses are required',
        requiredFields: ['sequenceId', 'sequenceTitle', 'startTime', 'completedPoses', 'totalPoses'],
        timestamp: new Date().toISOString()
      });
    }

    // Validate sequence ID format
    if (!sequenceId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid sequence ID format',
        message: 'Please provide a valid sequence ID',
        timestamp: new Date().toISOString()
      });
    }

    // Validate date formats
    const sessionStart = new Date(startTime);
    if (isNaN(sessionStart.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid start time format',
        message: 'Please provide a valid start time in ISO format',
        timestamp: new Date().toISOString()
      });
    }

    let sessionEnd = null;
    if (endTime) {
      sessionEnd = new Date(endTime);
      if (isNaN(sessionEnd.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid end time format',
          message: 'Please provide a valid end time in ISO format',
          timestamp: new Date().toISOString()
        });
      }
      if (sessionEnd <= sessionStart) {
        return res.status(400).json({
          success: false,
          error: 'Invalid time range',
          message: 'End time must be after start time',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Validate completed poses array
    if (!Array.isArray(completedPoses) || completedPoses.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid completed poses data',
        message: 'completedPoses must be a non-empty array',
        timestamp: new Date().toISOString()
      });
    }

    // Validate each completed pose
    for (let i = 0; i < completedPoses.length; i++) {
      const pose = completedPoses[i];
      if (!pose.name || typeof pose.name !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Invalid pose data',
          message: `Pose at index ${i} must have a valid name`,
          timestamp: new Date().toISOString()
        });
      }
      if (!pose.duration || typeof pose.duration !== 'number' || pose.duration < 1) {
        return res.status(400).json({
          success: false,
          error: 'Invalid pose duration',
          message: `Pose at index ${i} must have a valid duration (>= 1 second)`,
          timestamp: new Date().toISOString()
        });
      }
      if (!pose.difficulty || !['beginner', 'intermediate', 'advanced'].includes(pose.difficulty)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid pose difficulty',
          message: `Pose at index ${i} must have a valid difficulty (beginner, intermediate, or advanced)`,
          timestamp: new Date().toISOString()
        });
      }
      if (!pose.category || !['standing', 'seated', 'backbend', 'forward-fold', 'twist', 'inversion', 'arm-balance', 'hip-opener', 'core', 'relaxation'].includes(pose.category)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid pose category',
          message: `Pose at index ${i} must have a valid category`,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Validate user experience ratings if provided
    if (userExperience) {
      const { energyBefore, energyAfter, stressBefore, stressAfter, overallSatisfaction } = userExperience;
      
      if (energyBefore && (energyBefore < 1 || energyBefore > 10)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid energy rating',
          message: 'Energy levels must be between 1 and 10',
          timestamp: new Date().toISOString()
        });
      }
      
      if (energyAfter && (energyAfter < 1 || energyAfter > 10)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid energy rating',
          message: 'Energy levels must be between 1 and 10',
          timestamp: new Date().toISOString()
        });
      }
      
      if (stressBefore && (stressBefore < 1 || stressBefore > 10)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid stress rating',
          message: 'Stress levels must be between 1 and 10',
          timestamp: new Date().toISOString()
        });
      }
      
      if (stressAfter && (stressAfter < 1 || stressAfter > 10)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid stress rating',
          message: 'Stress levels must be between 1 and 10',
          timestamp: new Date().toISOString()
        });
      }
      
      if (overallSatisfaction && (overallSatisfaction < 1 || overallSatisfaction > 5)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid satisfaction rating',
          message: 'Overall satisfaction must be between 1 and 5',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Validate injuries if provided
    if (injuries && Array.isArray(injuries)) {
      for (let i = 0; i < injuries.length; i++) {
        const injury = injuries[i];
        if (!injury.bodyPart || !injury.description || !injury.severity) {
          return res.status(400).json({
            success: false,
            error: 'Invalid injury data',
            message: `Injury at index ${i} must have bodyPart, description, and severity`,
            timestamp: new Date().toISOString()
          });
        }
        if (!['minor', 'moderate', 'severe'].includes(injury.severity)) {
          return res.status(400).json({
            success: false,
            error: 'Invalid injury severity',
            message: `Injury severity must be minor, moderate, or severe`,
            timestamp: new Date().toISOString()
          });
        }
      }
    }

    // Verify sequence exists (optional validation)
    try {
      const sequence = await AsanaSequence.findById(sequenceId).select('title difficulty focus').lean();
      if (!sequence) {
        return res.status(404).json({
          success: false,
          error: 'Sequence not found',
          message: 'The referenced asana sequence does not exist',
          timestamp: new Date().toISOString()
        });
      }
    } catch (seqError) {
      console.warn('Could not verify sequence existence:', seqError);
      // Continue without sequence validation if AsanaSequence model is not available
    }

    // Prepare session data
    const sessionData = {
      userId,
      sequenceId,
      sequenceTitle,
      sessionDate: sessionDate ? new Date(sessionDate) : new Date(),
      startTime: sessionStart,
      endTime: sessionEnd,
      plannedDuration: plannedDuration || 0,
      completedPoses,
      totalPoses,
      difficulty: difficulty || 'beginner',
      focus: focus || ['mindfulness'],
      environment: environment || {},
      userExperience: userExperience || {},
      sessionNotes: sessionNotes || '',
      challenges: challenges || [],
      achievements: achievements || [],
      injuries: injuries || [],
      sessionType: sessionType || 'self-practice',
      instructor: instructor || {},
      tags: tags || [],
      abandonReason: abandonReason || ''
    };

    // Create new session
    const newSession = new Session(sessionData);
    const savedSession = await newSession.save();

    // Format response data
    const energyImprovement = savedSession.userExperience?.energyBefore && savedSession.userExperience?.energyAfter
      ? savedSession.userExperience.energyAfter - savedSession.userExperience.energyBefore
      : null;

    const stressReduction = savedSession.userExperience?.stressBefore && savedSession.userExperience?.stressAfter
      ? savedSession.userExperience.stressBefore - savedSession.userExperience.stressAfter
      : null;

    const formattedSession = {
      id: savedSession._id,
      userId: savedSession.userId,
      sequenceId: savedSession.sequenceId,
      sequenceTitle: savedSession.sequenceTitle,
      sessionDate: savedSession.sessionDate,
      sessionDateFormatted: savedSession.sessionDate.toISOString().split('T')[0],
      startTime: savedSession.startTime,
      endTime: savedSession.endTime,
      duration: savedSession.duration,
      durationInMinutes: Math.round(savedSession.duration / 60),
      durationFormatted: `${Math.floor(savedSession.duration / 60)}m ${savedSession.duration % 60}s`,
      plannedDuration: savedSession.plannedDuration,
      plannedDurationInMinutes: Math.round(savedSession.plannedDuration / 60),
      completedPoses: savedSession.completedPoses,
      totalPoses: savedSession.totalPoses,
      completedPosesCount: savedSession.completedPosesCount,
      skippedPosesCount: savedSession.skippedPosesCount,
      completionPercentage: savedSession.completionPercentage,
      difficulty: savedSession.difficulty,
      focus: savedSession.focus,
      sessionType: savedSession.sessionType,
      instructor: savedSession.instructor,
      environment: savedSession.environment,
      userExperience: {
        ...savedSession.userExperience,
        energyImprovement,
        stressReduction
      },
      sessionNotes: savedSession.sessionNotes,
      challenges: savedSession.challenges,
      achievements: savedSession.achievements,
      injuries: savedSession.injuries,
      tags: savedSession.tags,
      isCompleted: savedSession.isCompleted,
      isAbandoned: savedSession.isAbandoned,
      abandonReason: savedSession.abandonReason,
      createdAt: savedSession.createdAt,
      updatedAt: savedSession.updatedAt
    };

    // Calculate session insights
    const insights = {
      sessionQuality: (() => {
        if (savedSession.completionPercentage >= 90) return 'excellent';
        if (savedSession.completionPercentage >= 70) return 'good';
        if (savedSession.completionPercentage >= 50) return 'fair';
        return 'needs-improvement';
      })(),
      wellnessImpact: {
        energy: energyImprovement > 0 ? 'improved' : energyImprovement < 0 ? 'decreased' : 'neutral',
        stress: stressReduction > 0 ? 'reduced' : stressReduction < 0 ? 'increased' : 'neutral'
      },
      recommendations: (() => {
        const recs = [];
        if (savedSession.completionPercentage < 70) {
          recs.push('Consider choosing an easier difficulty level for better completion rates');
        }
        if (savedSession.injuries && savedSession.injuries.length > 0) {
          recs.push('Take extra care with poses that caused discomfort');
        }
        if (energyImprovement < 0) {
          recs.push('Try including more energizing poses in your practice');
        }
        if (stressReduction < 0) {
          recs.push('Focus on relaxation and breathing exercises');
        }
        return recs;
      })()
    };

    // Send successful response
    res.status(201).json({
      success: true,
      message: 'Session saved successfully',
      data: formattedSession,
      insights: insights,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error saving session:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Invalid session data',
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
        error: 'Duplicate session',
        message: 'A session with similar data already exists',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

/**
 * Get session by ID
 * @description Retrieves a specific session by its ID
 * @route GET /api/sessions/:id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getSessionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.query.userId || req.user?.id;

    // Validate session ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session ID format',
        message: 'Please provide a valid session ID',
        timestamp: new Date().toISOString()
      });
    }

    // Build query
    const query = { _id: id };
    if (userId) {
      query.userId = userId; // Ensure user can only access their own sessions
    }

    // Find session by ID with population
    const session = await Session.findOne(query)
      .populate('userId', 'username firstName lastName email')
      .populate('sequenceId', 'title description difficulty focus poses')
      .select('-__v')
      .lean();

    // Check if session exists
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found',
        message: 'No session found with the provided ID',
        timestamp: new Date().toISOString()
      });
    }

    // Format session data with detailed information
    const energyImprovement = session.userExperience?.energyBefore && session.userExperience?.energyAfter
      ? session.userExperience.energyAfter - session.userExperience.energyBefore
      : null;

    const stressReduction = session.userExperience?.stressBefore && session.userExperience?.stressAfter
      ? session.userExperience.stressBefore - session.userExperience.stressAfter
      : null;

    const formattedSession = {
      id: session._id,
      userId: session.userId,
      sequenceId: session.sequenceId,
      sequenceTitle: session.sequenceTitle,
      sessionDate: session.sessionDate,
      sessionDateFormatted: session.sessionDate.toISOString().split('T')[0],
      startTime: session.startTime,
      endTime: session.endTime,
      duration: session.duration,
      durationInMinutes: Math.round(session.duration / 60),
      durationFormatted: `${Math.floor(session.duration / 60)}m ${session.duration % 60}s`,
      plannedDuration: session.plannedDuration,
      plannedDurationInMinutes: Math.round(session.plannedDuration / 60),
      completedPoses: session.completedPoses,
      totalPoses: session.totalPoses,
      completedPosesCount: session.completedPosesCount,
      skippedPosesCount: session.skippedPosesCount,
      completionPercentage: session.completionPercentage,
      difficulty: session.difficulty,
      focus: session.focus,
      sessionType: session.sessionType,
      instructor: session.instructor,
      environment: session.environment,
      userExperience: {
        ...session.userExperience,
        energyImprovement,
        stressReduction
      },
      sessionNotes: session.sessionNotes,
      challenges: session.challenges,
      achievements: session.achievements,
      injuries: session.injuries,
      tags: session.tags,
      isCompleted: session.isCompleted,
      isAbandoned: session.isAbandoned,
      abandonReason: session.abandonReason,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt
    };

    // Send successful response
    res.status(200).json({
      success: true,
      message: 'Session retrieved successfully',
      data: formattedSession,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching session by ID:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid session ID',
        message: 'The provided session ID is not valid',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

module.exports = {
  getSessionHistory,
  saveSession,
  getSessionById
};