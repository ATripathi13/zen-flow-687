const AsanaSequence = require('../models/AsanaSequenceModel');

/**
 * Get current week number
 * @param {Date} date - Date object
 * @returns {number} Week number
 */
const getWeekNumber = (date) => {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
};

/**
 * Convert day name/number to day number
 * @param {string|number} day - Day name or number
 * @returns {number|null} Day number (0-6) or null if invalid
 */
const getDayNumber = (day) => {
  if (typeof day === 'number' && day >= 0 && day <= 6) {
    return day;
  }
  
  if (typeof day === 'string') {
    const dayNames = {
      'sunday': 0, 'sun': 0,
      'monday': 1, 'mon': 1,
      'tuesday': 2, 'tue': 2, 'tues': 2,
      'wednesday': 3, 'wed': 3,
      'thursday': 4, 'thu': 4, 'thur': 4, 'thurs': 4,
      'friday': 5, 'fri': 5,
      'saturday': 6, 'sat': 6
    };
    
    const dayKey = day.toLowerCase();
    return dayNames.hasOwnProperty(dayKey) ? dayNames[dayKey] : null;
  }
  
  return null;
};

/**
 * Get all asana sequences for the week
 * @description Retrieves all yoga asana sequences for a specific week
 * @route GET /api/sequences
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getWeeklySequences = async (req, res, next) => {
  try {
    // Extract query parameters
    const currentDate = new Date();
    const year = parseInt(req.query.year) || currentDate.getFullYear();
    const weekNumber = parseInt(req.query.week) || getWeekNumber(currentDate);
    const difficulty = req.query.difficulty;
    const focus = req.query.focus;
    const instructor = req.query.instructor;
    const sortBy = req.query.sortBy || 'dayOfWeek';
    const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
    const includeInactive = req.query.includeInactive === 'true';

    // Validate year and week parameters
    if (year < 2020 || year > 2050) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year',
        message: 'Year must be between 2020 and 2050',
        timestamp: new Date().toISOString()
      });
    }

    if (weekNumber < 1 || weekNumber > 53) {
      return res.status(400).json({
        success: false,
        error: 'Invalid week number',
        message: 'Week number must be between 1 and 53',
        timestamp: new Date().toISOString()
      });
    }

    // Build query object
    const query = {
      year: year,
      weekNumber: weekNumber
    };

    // Add optional filters
    if (!includeInactive) {
      query.isActive = true;
    }

    if (difficulty && ['beginner', 'intermediate', 'advanced', 'mixed'].includes(difficulty)) {
      query.difficulty = difficulty;
    }

    if (focus && ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding'].includes(focus)) {
      query.focus = { $in: [focus] };
    }

    if (instructor) {
      query['instructor.name'] = { $regex: instructor, $options: 'i' };
    }

    // Build sort object
    const validSortFields = ['dayOfWeek', 'title', 'difficulty', 'totalDuration', 'averageRating', 'practiceCount', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'dayOfWeek';
    const sort = { [sortField]: sortOrder };

    // If sorting by dayOfWeek, add secondary sort by title
    if (sortField === 'dayOfWeek') {
      sort.title = 1;
    }

    // Execute query with population
    const sequences = await AsanaSequence.find(query)
      .populate('createdBy', 'username firstName lastName')
      .populate('updatedBy', 'username firstName lastName')
      .sort(sort)
      .select('-__v')
      .lean();

    // Check if sequences exist for the requested week
    if (!sequences || sequences.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No sequences found',
        message: `No asana sequences found for week ${weekNumber} of ${year}`,
        filters: {
          year,
          weekNumber,
          difficulty,
          focus,
          instructor,
          includeInactive
        },
        timestamp: new Date().toISOString()
      });
    }

    // Calculate week date range
    const firstDayOfYear = new Date(year, 0, 1);
    const daysToAdd = (weekNumber - 1) * 7;
    const monday = new Date(firstDayOfYear.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    const sunday = new Date(monday.getTime() + 6 * 24 * 60 * 60 * 1000);

    // Format sequences with additional computed fields
    const formattedSequences = sequences.map(sequence => {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      return {
        id: sequence._id,
        title: sequence.title,
        description: sequence.description,
        dayOfWeek: sequence.dayOfWeek,
        dayName: dayNames[sequence.dayOfWeek],
        weekNumber: sequence.weekNumber,
        year: sequence.year,
        poses: sequence.poses,
        poseCount: sequence.poses ? sequence.poses.length : 0,
        totalDuration: sequence.totalDuration,
        totalDurationFormatted: `${Math.floor(sequence.totalDuration / 60)}m ${sequence.totalDuration % 60}s`,
        difficulty: sequence.difficulty,
        focus: sequence.focus,
        equipment: sequence.equipment,
        tags: sequence.tags,
        instructor: sequence.instructor,
        preparationNotes: sequence.preparationNotes,
        cooldownNotes: sequence.cooldownNotes,
        practiceCount: sequence.practiceCount,
        averageRating: sequence.averageRating,
        ratingCount: sequence.ratingCount,
        isActive: sequence.isActive,
        createdBy: sequence.createdBy,
        updatedBy: sequence.updatedBy,
        createdAt: sequence.createdAt,
        updatedAt: sequence.updatedAt
      };
    });

    // Calculate week statistics
    const weekStats = {
      totalSequences: formattedSequences.length,
      totalDuration: formattedSequences.reduce((sum, seq) => sum + seq.totalDuration, 0),
      totalPoses: formattedSequences.reduce((sum, seq) => sum + seq.poseCount, 0),
      averageRating: formattedSequences.length > 0 
        ? formattedSequences.reduce((sum, seq) => sum + seq.averageRating, 0) / formattedSequences.length 
        : 0,
      difficultyDistribution: {
        beginner: formattedSequences.filter(seq => seq.difficulty === 'beginner').length,
        intermediate: formattedSequences.filter(seq => seq.difficulty === 'intermediate').length,
        advanced: formattedSequences.filter(seq => seq.difficulty === 'advanced').length,
        mixed: formattedSequences.filter(seq => seq.difficulty === 'mixed').length
      },
      focusAreas: [...new Set(formattedSequences.flatMap(seq => seq.focus))]
    };

    // Group sequences by day of week
    const sequencesByDay = {
      Sunday: formattedSequences.filter(seq => seq.dayOfWeek === 0),
      Monday: formattedSequences.filter(seq => seq.dayOfWeek === 1),
      Tuesday: formattedSequences.filter(seq => seq.dayOfWeek === 2),
      Wednesday: formattedSequences.filter(seq => seq.dayOfWeek === 3),
      Thursday: formattedSequences.filter(seq => seq.dayOfWeek === 4),
      Friday: formattedSequences.filter(seq => seq.dayOfWeek === 5),
      Saturday: formattedSequences.filter(seq => seq.dayOfWeek === 6)
    };

    // Send successful response
    res.status(200).json({
      success: true,
      message: 'Weekly asana sequences retrieved successfully',
      data: formattedSequences,
      groupedByDay: sequencesByDay,
      weekInfo: {
        year,
        weekNumber,
        dateRange: {
          start: monday.toISOString().split('T')[0],
          end: sunday.toISOString().split('T')[0]
        },
        isCurrentWeek: year === currentDate.getFullYear() && weekNumber === getWeekNumber(currentDate)
      },
      statistics: weekStats,
      filters: {
        difficulty,
        focus,
        instructor,
        includeInactive,
        sortBy: sortField,
        sortOrder: sortOrder === 1 ? 'asc' : 'desc'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching weekly asana sequences:', error);
    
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
 * Get asana sequences for a specific day
 * @description Retrieves yoga asana sequences for a specific day of the week
 * @route GET /api/sequences/:day
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getDaySequences = async (req, res, next) => {
  try {
    const { day } = req.params;
    
    // Convert day parameter to day number
    const dayNumber = getDayNumber(day);
    
    if (dayNumber === null) {
      return res.status(400).json({
        success: false,
        error: 'Invalid day parameter',
        message: 'Day must be a valid day name (e.g., "monday", "tue") or number (0-6, where 0=Sunday)',
        examples: {
          dayNames: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
          dayNumbers: [0, 1, 2, 3, 4, 5, 6],
          abbreviations: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
        },
        timestamp: new Date().toISOString()
      });
    }

    // Extract query parameters
    const currentDate = new Date();
    const year = parseInt(req.query.year) || currentDate.getFullYear();
    const weekNumber = parseInt(req.query.week) || getWeekNumber(currentDate);
    const difficulty = req.query.difficulty;
    const focus = req.query.focus;
    const instructor = req.query.instructor;
    const sortBy = req.query.sortBy || 'title';
    const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
    const includeInactive = req.query.includeInactive === 'true';
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 1;

    // Validate parameters
    if (year < 2020 || year > 2050) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year',
        message: 'Year must be between 2020 and 2050',
        timestamp: new Date().toISOString()
      });
    }

    if (weekNumber < 1 || weekNumber > 53) {
      return res.status(400).json({
        success: false,
        error: 'Invalid week number',
        message: 'Week number must be between 1 and 53',
        timestamp: new Date().toISOString()
      });
    }

    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid pagination parameters',
        message: 'Page must be >= 1 and limit must be between 1 and 100',
        timestamp: new Date().toISOString()
      });
    }

    // Build query object
    const query = {
      dayOfWeek: dayNumber,
      year: year,
      weekNumber: weekNumber
    };

    // Add optional filters
    if (!includeInactive) {
      query.isActive = true;
    }

    if (difficulty && ['beginner', 'intermediate', 'advanced', 'mixed'].includes(difficulty)) {
      query.difficulty = difficulty;
    }

    if (focus && ['strength', 'flexibility', 'balance', 'relaxation', 'mindfulness', 'detox', 'energizing', 'grounding'].includes(focus)) {
      query.focus = { $in: [focus] };
    }

    if (instructor) {
      query['instructor.name'] = { $regex: instructor, $options: 'i' };
    }

    // Build sort object
    const validSortFields = ['title', 'difficulty', 'totalDuration', 'averageRating', 'practiceCount', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'title';
    const sort = { [sortField]: sortOrder };

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute queries
    const [sequences, totalCount] = await Promise.all([
      AsanaSequence.find(query)
        .populate('createdBy', 'username firstName lastName')
        .populate('updatedBy', 'username firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean(),
      AsanaSequence.countDocuments(query)
    ]);

    // Check if sequences exist
    if (!sequences || sequences.length === 0) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return res.status(404).json({
        success: false,
        error: 'No sequences found',
        message: `No asana sequences found for ${dayNames[dayNumber]} of week ${weekNumber}, ${year}`,
        queryInfo: {
          day: dayNames[dayNumber],
          dayNumber,
          year,
          weekNumber,
          filters: {
            difficulty,
            focus,
            instructor,
            includeInactive
          }
        },
        timestamp: new Date().toISOString()
      });
    }

    // Format sequences
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const formattedSequences = sequences.map(sequence => ({
      id: sequence._id,
      title: sequence.title,
      description: sequence.description,
      dayOfWeek: sequence.dayOfWeek,
      dayName: dayNames[sequence.dayOfWeek],
      weekNumber: sequence.weekNumber,
      year: sequence.year,
      poses: sequence.poses,
      poseCount: sequence.poses ? sequence.poses.length : 0,
      totalDuration: sequence.totalDuration,
      totalDurationFormatted: `${Math.floor(sequence.totalDuration / 60)}m ${sequence.totalDuration % 60}s`,
      difficulty: sequence.difficulty,
      focus: sequence.focus,
      equipment: sequence.equipment,
      tags: sequence.tags,
      instructor: sequence.instructor,
      preparationNotes: sequence.preparationNotes,
      cooldownNotes: sequence.cooldownNotes,
      practiceCount: sequence.practiceCount,
      averageRating: sequence.averageRating,
      ratingCount: sequence.ratingCount,
      isActive: sequence.isActive,
      createdBy: sequence.createdBy,
      updatedBy: sequence.updatedBy,
      createdAt: sequence.createdAt,
      updatedAt: sequence.updatedAt
    }));

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Calculate day statistics
    const dayStats = {
      totalSequences: totalCount,
      displayedSequences: formattedSequences.length,
      totalDuration: formattedSequences.reduce((sum, seq) => sum + seq.totalDuration, 0),
      totalPoses: formattedSequences.reduce((sum, seq) => sum + seq.poseCount, 0),
      averageRating: formattedSequences.length > 0 
        ? formattedSequences.reduce((sum, seq) => sum + seq.averageRating, 0) / formattedSequences.length 
        : 0,
      difficultyDistribution: {
        beginner: formattedSequences.filter(seq => seq.difficulty === 'beginner').length,
        intermediate: formattedSequences.filter(seq => seq.difficulty === 'intermediate').length,
        advanced: formattedSequences.filter(seq => seq.difficulty === 'advanced').length,
        mixed: formattedSequences.filter(seq => seq.difficulty === 'mixed').length
      },
      focusAreas: [...new Set(formattedSequences.flatMap(seq => seq.focus))]
    };

    // Calculate week date range
    const firstDayOfYear = new Date(year, 0, 1);
    const daysToAdd = (weekNumber - 1) * 7;
    const monday = new Date(firstDayOfYear.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    const specificDate = new Date(monday.getTime() + dayNumber * 24 * 60 * 60 * 1000);

    // Send successful response
    res.status(200).json({
      success: true,
      message: `Asana sequences for ${dayNames[dayNumber]} retrieved successfully`,
      data: formattedSequences,
      dayInfo: {
        day: dayNames[dayNumber],
        dayNumber,
        date: specificDate.toISOString().split('T')[0],
        year,
        weekNumber,
        isToday: specificDate.toDateString() === new Date().toDateString()
      },
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage,
        hasPrevPage,
        limit
      },
      statistics: dayStats,
      filters: {
        difficulty,
        focus,
        instructor,
        includeInactive,
        sortBy: sortField,
        sortOrder: sortOrder === 1 ? 'asc' : 'desc'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching day asana sequences:', error);
    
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
 * Get sequence by ID
 * @description Retrieves a specific asana sequence by its ID
 * @route GET /api/sequences/:id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getSequenceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate sequence ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid sequence ID format',
        message: 'Please provide a valid sequence ID',
        timestamp: new Date().toISOString()
      });
    }

    // Find sequence by ID with population
    const sequence = await AsanaSequence.findById(id)
      .populate('createdBy', 'username firstName lastName email')
      .populate('updatedBy', 'username firstName lastName email')
      .select('-__v')
      .lean();

    // Check if sequence exists
    if (!sequence) {
      return res.status(404).json({
        success: false,
        error: 'Sequence not found',
        message: 'No asana sequence found with the provided ID',
        timestamp: new Date().toISOString()
      });
    }

    // Format sequence data
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const formattedSequence = {
      id: sequence._id,
      title: sequence.title,
      description: sequence.description,
      dayOfWeek: sequence.dayOfWeek,
      dayName: dayNames[sequence.dayOfWeek],
      weekNumber: sequence.weekNumber,
      year: sequence.year,
      poses: sequence.poses,
      poseCount: sequence.poses ? sequence.poses.length : 0,
      totalDuration: sequence.totalDuration,
      totalDurationFormatted: `${Math.floor(sequence.totalDuration / 60)}m ${sequence.totalDuration % 60}s`,
      difficulty: sequence.difficulty,
      focus: sequence.focus,
      equipment: sequence.equipment,
      tags: sequence.tags,
      instructor: sequence.instructor,
      preparationNotes: sequence.preparationNotes,
      cooldownNotes: sequence.cooldownNotes,
      practiceCount: sequence.practiceCount,
      averageRating: sequence.averageRating,
      ratingCount: sequence.ratingCount,
      isActive: sequence.isActive,
      createdBy: sequence.createdBy,
      updatedBy: sequence.updatedBy,
      createdAt: sequence.createdAt,
      updatedAt: sequence.updatedAt
    };

    // Send successful response
    res.status(200).json({
      success: true,
      message: 'Asana sequence retrieved successfully',
      data: formattedSequence,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching asana sequence by ID:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid sequence ID',
        message: 'The provided sequence ID is not valid',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

module.exports = {
  getWeeklySequences,
  getDaySequences,
  getSequenceById
};