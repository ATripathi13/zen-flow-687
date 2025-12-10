const express = require('express');
const { getSessionHistory, saveSession, getSessionById } = require('../controllers/sessionController');

const router = express.Router();

/**
 * @route   GET /api/sessions
 * @desc    Get user's session history with filtering and pagination
 * @access  Private (requires authentication)
 * @query   userId - Optional user ID (if not provided, uses authenticated user's ID)
 * @query   page - Page number for pagination (default: 1)
 * @query   limit - Number of results per page (default: 10, max: 100)
 * @query   sortBy - Sort field: sessionDate, duration, completionPercentage, userExperience.overallSatisfaction, createdAt (default: sessionDate)
 * @query   sortOrder - Sort order: asc, desc (default: desc)
 * @query   difficulty - Filter by difficulty: beginner, intermediate, advanced, mixed
 * @query   focus - Filter by focus area: strength, flexibility, balance, relaxation, mindfulness, detox, energizing, grounding
 * @query   completed - Filter by completion status: true, false
 * @query   dateFrom - Filter sessions from date (YYYY-MM-DD format)
 * @query   dateTo - Filter sessions to date (YYYY-MM-DD format)
 * @query   minDuration - Minimum session duration in minutes
 * @query   maxDuration - Maximum session duration in minutes
 * @query   minRating - Minimum user satisfaction rating (1-5)
 * @query   sessionType - Filter by session type: guided, self-practice, class, workshop
 * @query   includeAbandoned - Include abandoned sessions: true, false (default: false)
 * @example GET /api/sessions?page=1&limit=20&difficulty=beginner&dateFrom=2024-01-01&dateTo=2024-12-31&sortBy=sessionDate&sortOrder=desc
 */
router.get('/', getSessionHistory);

/**
 * @route   POST /api/sessions
 * @desc    Save a completed or abandoned yoga session
 * @access  Private (requires authentication)
 * @body    {
 *            userId?: string (extracted from auth if not provided),
 *            sequenceId: string (required),
 *            sequenceTitle: string (required),
 *            sessionDate?: string (ISO date, defaults to now),
 *            startTime: string (required, ISO datetime),
 *            endTime?: string (ISO datetime),
 *            plannedDuration?: number (seconds),
 *            completedPoses: [{
 *              name: string (required),
 *              sanskritName?: string,
 *              duration: number (required, seconds),
 *              actualDuration?: number (seconds),
 *              difficulty: string (required: beginner|intermediate|advanced),
 *              category: string (required: standing|seated|backbend|etc),
 *              breathCount?: number,
 *              actualBreathCount?: number,
 *              completed?: boolean (default: true),
 *              skipped?: boolean (default: false),
 *              modified?: boolean (default: false),
 *              modificationUsed?: string,
 *              userRating?: number (1-5),
 *              userNotes?: string
 *            }] (required),
 *            totalPoses: number (required),
 *            difficulty?: string (beginner|intermediate|advanced|mixed),
 *            focus?: [string] (strength|flexibility|balance|etc),
 *            environment?: {
 *              location?: string,
 *              temperature?: number,
 *              humidity?: number,
 *              equipmentUsed?: [string]
 *            },
 *            userExperience?: {
 *              energyBefore?: number (1-10),
 *              energyAfter?: number (1-10),
 *              moodBefore?: string,
 *              moodAfter?: string,
 *              stressBefore?: number (1-10),
 *              stressAfter?: number (1-10),
 *              overallSatisfaction?: number (1-5),
 *              wouldRecommend?: boolean
 *            },
 *            sessionNotes?: string,
 *            challenges?: [string],
 *            achievements?: [string],
 *            injuries?: [{
 *              bodyPart: string (required),
 *              description: string (required),
 *              severity: string (required: minor|moderate|severe)
 *            }],
 *            sessionType?: string (guided|self-practice|class|workshop),
 *            instructor?: {
 *              name?: string,
 *              style?: string
 *            },
 *            tags?: [string],
 *            abandonReason?: string
 *          }
 * @example POST /api/sessions
 */
router.post('/', saveSession);

/**
 * @route   GET /api/sessions/:id
 * @desc    Get a specific session by ID
 * @access  Private (requires authentication)
 * @params  id - MongoDB ObjectId of the session
 * @query   userId - Optional user ID for additional security (ensures user can only access their own sessions)
 * @example GET /api/sessions/507f1f77bcf86cd799439011
 */
router.get('/:id', getSessionById);

module.exports = router;