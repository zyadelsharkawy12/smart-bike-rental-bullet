
const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

async function register({ full_name, email, password, phone_number }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await pool.query(
    'SELECT user_id FROM users WHERE email = $1',
    [normalizedEmail]
  );

  if (existingUser.rows.length > 0) {
    throw new Error('Email already registered');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, phone_number, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id, full_name, email, role, phone_number, account_status, created_at`,
      [
        full_name.trim(),
        normalizedEmail,
        passwordHash,
        phone_number?.trim() || null,
        'rider'
      ]
    );

    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new Error('Email already registered');
    }

    throw error;
  }
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query(
    `SELECT user_id, full_name, email, password_hash, role, phone_number, account_status
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  if (result.rows.length === 0) {
    throw new Error('Invalid email or password');
  }

  const user = result.rows[0];

  if (user.account_status !== 'active') {
    throw new Error('Account is not active');
  }

  const passwordMatch = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatch) {
    throw new Error('Invalid email or password');
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }

  const token = jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { password_hash, ...safeUser } = user;

  return { token, user: safeUser };
}

module.exports = { register, login };
