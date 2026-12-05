
const authService = require('../services/auth.service');

async function register(req, res) {
  try {
    const { full_name, email, password, phone_number } = req.body || {};

    // Validate required fields
    if (
      typeof full_name !== 'string' ||
      !full_name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({
        message: 'Full name, email, and password are required'
      });
    }

    // Validate field lengths and phone number
    if (full_name.trim().length > 100) {
      return res.status(400).json({
        message: 'Full name must not exceed 100 characters'
      });
    }

    if (email.trim().length > 255) {
      return res.status(400).json({
        message: 'Email must not exceed 255 characters'
      });
    }

    if (
      phone_number !== undefined &&
      phone_number !== null &&
      (
        typeof phone_number !== 'string' ||
        phone_number.trim().length > 20
      )
    ) {
      return res.status(400).json({
        message: 'Invalid phone number'
      });
    }

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        message: 'Invalid email format'
      });
    }

    // Validate password length
    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters'
      });
    }

    const user = await authService.register({
      full_name,
      email,
      password,
      phone_number
    });

    return res.status(201).json({
      message: 'Registration successful',
      user
    });

  } catch (error) {
    if (error.message === 'Email already registered') {
      return res.status(409).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    // Validate required fields
    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const result = await authService.login({
      email,
      password
    });

    return res.status(200).json({
      message: 'Login successful',
      ...result
    });

  } catch (error) {
    if (error.message === 'Invalid email or password') {
      return res.status(401).json({
        message: error.message
      });
    }

    if (error.message === 'Account is not active') {
      return res.status(403).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
}

module.exports = {
  register,
  login
};

