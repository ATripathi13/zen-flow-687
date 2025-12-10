const express = require('express');
const { getWeeklySequences, getDaySequences, getSequenceById } = require('../controllers/sequenceController');

const router = express.Router();

/**
 * @route   GET /api/sequences
 * @desc    Get all asana sequences for a specific week
 * @access  Public
 * @query   year - Year (default: current year)
 * @query   week - Week number 1-53 (default: current week)
 * @query   difficulty - Filter by difficulty: beginner, intermediate, advanced, mixed
 * @query   focus - Filter by focus area: strength, flexibility, balance, relaxation, mindfulness, detox, energizing, grounding
 * @query   instructor - Filter by instructor name (partial match, case insensitive)
 * @query   sortBy - Sort field: dayOfWeek, title, difficulty, totalDuration, averageRating, practiceCount, createdAt (default: dayOfWeek)
 * @query   sortOrder - Sort order: asc, desc (default: asc)
 * @query   includeInactive - Include inactive sequences: true, false (default: false)
 * @example GET /api/sequences?year=2024&week=12&difficulty=beginner&focus=relaxation&sortBy=averageRating&sortOrder=desc
 */
router.get('/', getWeeklySequences);

/**
 * @route   GET /api/sequences/:day
 * @desc    Get asana sequences for a specific day of the week
 * @access  Public
 * @params  day - Day name (monday, tuesday, etc.) or number (0-6, where 0=Sunday)
 * @query   year - Year (default: current year)
 * @query   week - Week number 1-53 (default: current week)
 * @query   difficulty - Filter by difficulty: beginner, intermediate, advanced, mixed
 * @query   focus - Filter by focus area: strength, flexibility, balance, relaxation, mindfulness, detox, energizing, grounding
 * @query   instructor - Filter by instructor name (partial match, case insensitive)
 * @query   sortBy - Sort field: title, difficulty, totalDuration, averageRating, practiceCount, createdAt (default: title)
 * @query   sortOrder - Sort order: asc, desc (default: asc)
 * @query   includeInactive - Include inactive sequences: true, false (default: false)
 * @query   page - Page number for pagination (default: 1)
 * @query   limit - Number of results per page (default: 10, max: 100)
 * @example GET /api/sequences/monday?year=2024&week=12&difficulty=beginner&sortBy=averageRating&sortOrder=desc
 * @example GET /api/sequences/1?focus=relaxation&limit=5
 */
router.get('/:day', (req, res, next) => {
  const { day } = req.params;
  
  // Check if the day parameter is a valid MongoDB ObjectId (24 hex characters)
  // If it is, route to getSequenceById instead of getDaySequences
  if (day.match(/^[0-9a-fA-F]{24}$/)) {
    return getSequenceById(req, res, next);
  }
  
  // Otherwise, treat it as a day parameter
  return getDaySequences(req, res, next);
});

module.exports = router;