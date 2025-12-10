const express = require('express');
const { getUserProfile, createOrUpdateProfile, getUserProfiles } = require('../controllers/profileController');

const router = express.Router();

/**
 * @route   GET /api/profile
 * @desc    Get user profile by ID
 * @access  Private (requires authentication)
 * @query   userId - Optional user ID (if not provided, uses authenticated user's ID)
 */
router.get('/', getUserProfile);

/**
 * @route   POST /api/profile
 * @desc    Create or update user profile
 * @access  Private (requires authentication)
 * @body    {
 *            userId?: string,
 *            username?: string,
 *            email?: string,
 *            firstName?: string,
 *            lastName?: string,
 *            dateOfBirth?: string,
 *            phoneNumber?: string,
 *            address?: {
 *              street?: string,
 *              city?: string,
 *              state?: string,
 *              postalCode?: string,
 *              country?: string
 *            },
 *            profilePicture?: string,
 *            bio?: string,
 *            preferences?: {
 *              theme?: string,
 *              language?: string,
 *              notifications?: {
 *                email?: boolean,
 *                push?: boolean
 *              }
 *            }
 *          }
 */
router.post('/', createOrUpdateProfile);

/**
 * @route   GET /api/profiles
 * @desc    Get multiple user profiles with pagination (admin only)
 * @access  Private (requires admin authentication)
 * @query   page - Page number (default: 1)
 * @query   limit - Number of results per page (default: 10, max: 100)
 * @query   search - Search term for username, email, firstName, or lastName
 * @query   sortBy - Field to sort by (default: 'createdAt')
 * @query   sortOrder - Sort order 'asc' or 'desc' (default: 'desc')
 */
router.get('/all', getUserProfiles);

module.exports = router;