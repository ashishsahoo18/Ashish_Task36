const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// In-memory array to store registered users (resets when server restarts)
const users = [];

/**
 * POST /register
 * Registers a new user with a hashed password stored in the in-memory array.
 */
const register = async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.'
      });
    }

    const trimmedUsername = username.trim();

    if (!trimmedUsername || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password cannot be empty.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const existingUser = users.find(
      (user) => user.username.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Username is already taken. Please choose another one.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = {
      id: users.length + 1,
      username: trimmedUsername,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: {
        id: newUser.id,
        username: newUser.username,
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during registration.'
    });
  }
};

/**
 * POST /login
 * Authenticates an existing user and returns a 1-hour JWT.
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.'
      });
    }

    const trimmedUsername = username.trim();

    if (!trimmedUsername || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password cannot be empty.'
      });
    }

    const user = users.find(
      (item) => item.username.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.'
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server configuration error: JWT_SECRET is not set.'
      });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      secret,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      expiresIn: '1h',
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during login.'
    });
  }
};

/**
 * GET /protected
 * Returns a personalized welcome message for the authenticated user.
 */
const getProtected = (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: `Welcome, ${req.user.username}! You have successfully accessed the protected route.`,
      user: {
        id: req.user.id,
        username: req.user.username
      },
      accessedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Protected route error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while accessing protected route.'
    });
  }
};

module.exports = {
  register,
  login,
  getProtected
};
