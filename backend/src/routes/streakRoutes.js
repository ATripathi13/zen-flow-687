const express = require('express');
const { getCurrentStreak, updateStreak, updateStreakWithSession } = require('../controllers/streakController');

const router = express.Router();

/**
 * @route   GET /api/streak
 * @desc    Get current streak data for a user
 * @access  Private (requires authentication)
 * @query   userId - Optional user ID (if not provided, uses authenticated user's ID)
 * @query   includeEntries - Include recent streak entries: true, false (default: false)
 * @query   entriesLimit - Number of recent entries to include (default: 30, max: 100)
 * @query   includeMilestones - Include milestone data: true, false (default: true)
 * @query   includeAchievements - Include achievement data: true, false (default: true)
 * @example GET /api/streak?includeEntries=true&entriesLimit=10&includeMilestones=true
 */
router.get('/', getCurrentStreak);

/**
 * @route   POST /api/streak
 * @desc    Update streak data after completing a yoga session
 * @access  Private (requires authentication)
 * @body    {
 *            userId?: string (extracted from auth if not provided),
 *            sessionId: string (required),
 *            sessionDate?: string (ISO date, defaults to today),
 *            sessionDuration: number (required, in seconds),
 *            completionPercentage: number (required, 0-100),
 *            difficulty?: string (beginner|intermediate|advanced|mixed),
 *            focus?: [string] (array of focus areas),
 *            satisfactionRating?: number (1-5),
 *            notes?: string,
 *            totalPoses?: number,
 *            completedPoses?: number,
 *            skippedPoses?: number,
 *            modifiedPoses?: number,
 *            achievements?: [string],
 *            challenges?: [string],
 *            injuries?: [object],
 *            environment?: object
 *          }
 * @example POST /api/streak
 * @returns {
 *   success: boolean,
 *   message: string,
 *   data: {
 *     id: string,
 *     userId: object,
 *     streakData: {
 *       current: {
 *         streak: number,
 *         startDate: date,
 *         startDateFormatted: string,
 *         isNewDay: boolean
 *       },
 *       allTime: {
 *         longestStreak: number,
 *         totalSessions: number,
 *         totalPracticeTime: number,
 *         totalPracticeTimeFormatted: string
 *       }
 *     },
 *     sessionData: {
 *       date: date,
 *       dateFormatted: string,
 *       duration: number,
 *       durationFormatted: string,
 *       completionPercentage: number,
 *       difficulty: string,
 *       focus: [string],
 *       satisfactionRating: number,
 *       wasUpdated: boolean
 *     },
 *     improvements: {
 *       streakGrowth: number,
 *       newPersonalBest: boolean,
 *       milestoneProgress: {
 *         achieved: number,
 *         next: {
 *           target: number,
 *           title: string,
 *           daysRemaining: number
 *         }
 *       },
 *       weeklyProgress: {
 *         current: number,
 *         goal: number,
 *         percentage: number,
 *         isComplete: boolean
 *       }
 *     },
 *     newMilestones: [{
 *       streakLength: number,
 *       title: string,
 *       description: string,
 *       badge: string,
 *       isSpecial: boolean
 *     }],
 *     newAchievements: [{
 *       type: string,
 *       name: string,
 *       description: string,
 *       badge: string,
 *       value: number,
 *       isRare: boolean
 *     }],
 *     motivationalMessage: string,
 *     lastPracticeDate: date,
 *     lastPracticeDateFormatted: string,
 *     updatedAt: date
 *   },
 *   timestamp: string
 * }
 */
router.post('/', updateStreak);

/**
 * @route   POST /api/streak/update
 * @desc    Update streak data with a completed session (legacy endpoint)
 * @access  Private (requires authentication)
 * @body    {
 *            userId?: string (extracted from auth if not provided),
 *            sessionId: string (required),
 *            sessionDuration: number (required, in seconds),
 *            completionPercentage: number (required, 0-100),
 *            difficulty?: string (beginner|intermediate|advanced),
 *            focus?: [string] (array of focus areas),
 *            satisfactionRating?: number (1-5),
 *            notes?: string
 *          }
 * @example POST /api/streak/update
 * @returns {
 *   success: boolean,
 *   message: string,
 *   data: {
 *     currentStreak: number,
 *     longestStreak: number,
 *     totalSessions: number,
 *     newMilestones: array // any milestones achieved with this session
 *   },
 *   timestamp: string
 * }
 */
router.post('/update', updateStreakWithSession);

module.exports = router;