const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validateRegisterInput, validateLoginInput } = require('../validators/authValidator');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * Generate JWT Token
 * @param {string} id - User ID
 */
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'dev_secret_key_for_resume_analyzer_321',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate Input
    const { errors, isValid } = validateRegisterInput(req.body);
    if (!isValid) {
      return sendError(res, 'Validation error', 400, errors);
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendError(res, 'A user with this email already exists', 400);
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    if (user) {
      const token = generateToken(user._id);
      return sendSuccess(res, {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt
        },
        token
      }, 201, 'User registered successfully');
    } else {
      return sendError(res, 'Invalid user data', 400);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate Input
    const { errors, isValid } = validateLoginInput(req.body);
    if (!isValid) {
      return sendError(res, 'Validation error', 400, errors);
    }

    // Find User
    const user = await User.findOne({ email });
    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Check password match
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const token = generateToken(user._id);
    return sendSuccess(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      },
      token
    }, 200, 'User logged in successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser
};
