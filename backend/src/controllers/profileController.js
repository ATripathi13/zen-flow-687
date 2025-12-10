const User = require('../models/UserModel');

/**
 * Get user profile
 * @description Retrieves the user profile data by user ID
 * @route GET /api/profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getUserProfile = async (req, res, next) => {
  try {
    // TODO: Extract user ID from JWT token or session
    // For now, using a placeholder user ID from query params or default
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

    // Find user by ID, excluding sensitive fields
    const user = await User.findById(userId)
      .select('-__v')
      .lean();

    // Check if user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: 'No user profile found with the provided ID',
        timestamp: new Date().toISOString()
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Account inactive',
        message: 'This user account is currently inactive',
        timestamp: new Date().toISOString()
      });
    }

    // Calculate age if date of birth is provided
    let age = null;
    if (user.dateOfBirth) {
      const today = new Date();
      const birthDate = new Date(user.dateOfBirth);
      age = today.getFullYear() - birthDate.getFullYear();
      const monthDifference = today.getMonth() - birthDate.getMonth();
      if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
    }

    // Prepare response data
    const profileData = {
      id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      dateOfBirth: user.dateOfBirth,
      age: age,
      phoneNumber: user.phoneNumber,
      address: user.address,
      profilePicture: user.profilePicture,
      bio: user.bio,
      preferences: user.preferences,
      lastLoginAt: user.lastLoginAt,
      memberSince: user.createdAt,
      lastUpdated: user.updatedAt
    };

    // Update last login timestamp (optional)
    await User.findByIdAndUpdate(userId, { lastLoginAt: new Date() });

    // Send successful response
    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: profileData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching user profile:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID',
        message: 'The provided user ID is not valid',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

/**
 * Create or update user profile
 * @description Creates a new user profile or updates an existing one
 * @route POST /api/profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const createOrUpdateProfile = async (req, res, next) => {
  try {
    // TODO: Extract user ID from JWT token or session
    // For now, using a placeholder user ID from body or default
    const userId = req.body.userId || req.user?.id;
    
    // Extract profile data from request body
    const {
      username,
      email,
      firstName,
      lastName,
      dateOfBirth,
      phoneNumber,
      address,
      profilePicture,
      bio,
      preferences
    } = req.body;

    // Validate required fields for new profile creation
    if (!userId && (!username || !email || !firstName || !lastName)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'Username, email, firstName, and lastName are required for new profiles',
        timestamp: new Date().toISOString()
      });
    }

    // Validate email format
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format',
        message: 'Please provide a valid email address',
        timestamp: new Date().toISOString()
      });
    }

    // Validate date of birth
    if (dateOfBirth) {
      const birthDate = new Date(dateOfBirth);
      if (isNaN(birthDate.getTime()) || birthDate > new Date()) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date of birth',
          message: 'Date of birth must be a valid date in the past',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Validate phone number format
    if (phoneNumber && !/^\+?[1-9]\d{1,14}$/.test(phoneNumber)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid phone number format',
        message: 'Please provide a valid phone number',
        timestamp: new Date().toISOString()
      });
    }

    // Validate profile picture URL
    if (profilePicture && !/^https?:\/\/.+/.test(profilePicture)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid profile picture URL',
        message: 'Profile picture must be a valid HTTP/HTTPS URL',
        timestamp: new Date().toISOString()
      });
    }

    // Prepare update data
    const updateData = {};
    if (username) updateData.username = username.trim();
    if (email) updateData.email = email.trim().toLowerCase();
    if (firstName) updateData.firstName = firstName.trim();
    if (lastName) updateData.lastName = lastName.trim();
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    if (phoneNumber) updateData.phoneNumber = phoneNumber.trim();
    if (address) updateData.address = address;
    if (profilePicture) updateData.profilePicture = profilePicture;
    if (bio) updateData.bio = bio.trim();
    if (preferences) updateData.preferences = preferences;

    let user;
    let isNewUser = false;

    if (userId) {
      // Update existing user profile
      if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid user ID format',
          message: 'Please provide a valid user ID',
          timestamp: new Date().toISOString()
        });
      }

      user = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { 
          new: true,
          runValidators: true,
          select: '-__v'
        }
      ).lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          message: 'No user profile found with the provided ID',
          timestamp: new Date().toISOString()
        });
      }
    } else {
      // Create new user profile
      const newUser = new User(updateData);
      user = await newUser.save();
      user = user.toObject();
      delete user.__v;
      isNewUser = true;
    }

    // Calculate age if date of birth is provided
    let age = null;
    if (user.dateOfBirth) {
      const today = new Date();
      const birthDate = new Date(user.dateOfBirth);
      age = today.getFullYear() - birthDate.getFullYear();
      const monthDifference = today.getMonth() - birthDate.getMonth();
      if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
    }

    // Prepare response data
    const profileData = {
      id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      dateOfBirth: user.dateOfBirth,
      age: age,
      phoneNumber: user.phoneNumber,
      address: user.address,
      profilePicture: user.profilePicture,
      bio: user.bio,
      preferences: user.preferences,
      isActive: user.isActive,
      memberSince: user.createdAt,
      lastUpdated: user.updatedAt
    };

    // Send successful response
    const statusCode = isNewUser ? 201 : 200;
    const message = isNewUser ? 'Profile created successfully' : 'Profile updated successfully';

    res.status(statusCode).json({
      success: true,
      message: message,
      data: profileData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error creating/updating user profile:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Invalid input data',
        details: validationErrors,
        timestamp: new Date().toISOString()
      });
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      const value = error.keyValue[field];
      return res.status(400).json({
        success: false,
        error: 'Duplicate Entry',
        message: `A user with this ${field} (${value}) already exists`,
        timestamp: new Date().toISOString()
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID',
        message: 'The provided user ID is not valid',
        timestamp: new Date().toISOString()
      });
    }

    // Pass error to error handling middleware
    next(error);
  }
};

/**
 * Get multiple user profiles (admin function)
 * @description Retrieves multiple user profiles with pagination
 * @route GET /api/profiles
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getUserProfiles = async (req, res, next) => {
  try {
    // Extract query parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid pagination parameters',
        message: 'Page must be >= 1 and limit must be between 1 and 100',
        timestamp: new Date().toISOString()
      });
    }

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { username: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { firstName: { $regex: search, $options: 'i' } },
            { lastName: { $regex: search, $options: 'i' } }
          ]
        }
      : {};

    // Calculate skip value for pagination
    const skip = (page - 1) * limit;

    // Build sort object
    const sort = { [sortBy]: sortOrder };

    // Execute queries
    const [users, totalUsers] = await Promise.all([
      User.find(searchQuery)
        .select('-__v')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(searchQuery)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalUsers / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Format user data
    const formattedUsers = users.map(user => ({
      id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      memberSince: user.createdAt
    }));

    // Send response
    res.status(200).json({
      success: true,
      message: 'User profiles retrieved successfully',
      data: formattedUsers,
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers,
        hasNextPage,
        hasPrevPage,
        limit
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching user profiles:', error);
    next(error);
  }
};

module.exports = {
  getUserProfile,
  createOrUpdateProfile,
  getUserProfiles
};