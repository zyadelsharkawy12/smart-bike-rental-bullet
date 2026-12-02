
const authService = require('../services/auth.service');

async function register(req, res) {
  try {
    const { full_name, email, password, phone_number } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        message: 'Full name, email, and password are required'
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
      return res.status(409).json({ message: error.message });
    }

    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const result = await authService.login({ email, password });

    return res.status(200).json({
      message: 'Login successful',
      ...result
    });
  } catch (error) {
    if (error.message === 'Invalid email or password') {
      return res.status(401).json({ message: error.message });
    }

    if (error.message === 'Account is not active') {
      return res.status(403).json({ message: error.message });
    }

    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = { register, login };
