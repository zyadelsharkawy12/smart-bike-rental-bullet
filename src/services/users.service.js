
const pool = require("../config/db");

function createError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Get user profile
async function getUserById(userId) {
    const query = `
        SELECT
            user_id,
            full_name,
            email,
            phone_number,
            role,
            account_status,
            created_at
        FROM users
        WHERE user_id = $1
    `;

    const result = await pool.query(query, [userId]);

    if (result.rows.length === 0) {
        throw createError("User not found", 404);
    }

    return result.rows[0];
}

// Update user profile
async function updateUser(userId, updates) {
    const { fullName, phoneNumber } = updates;

    const query = `
        UPDATE users
        SET
            full_name = CASE
                WHEN $2::boolean THEN $3
                ELSE full_name
            END,
            phone_number = CASE
                WHEN $4::boolean THEN $5
                ELSE phone_number
            END,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $1
        RETURNING
            user_id,
            full_name,
            email,
            phone_number,
            role,
            account_status,
            created_at,
            updated_at
    `;

    const values = [
        userId,
        fullName !== undefined,
        fullName ?? null,
        phoneNumber !== undefined,
        phoneNumber ?? null
    ];

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
        throw createError("User not found", 404);
    }

    return result.rows[0];
}

// Statistics need an approved formula or database fields

async function getUserStats(userId) {
    const query = `
        SELECT
            COALESCE(SUM(distance_km), 0) AS total_distance_km,
            COALESCE(SUM(co2_saved_g), 0) AS total_co2_saved_g,
            COALESCE(SUM(calories_burned), 0) AS total_calories_burned
        FROM rentals
        WHERE user_id = $1
          AND rental_status = 'completed'
          AND end_time IS NOT NULL;
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0];
}

module.exports = {
    getUserById,
    updateUser,
    getUserStats
};
