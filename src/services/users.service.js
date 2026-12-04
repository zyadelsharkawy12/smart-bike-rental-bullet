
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
    throw createError(
        "Statistics are not configured yet. Distance, CO2 and calories data or approved calculation rules are required.",
        501
    );
}

module.exports = {
    getUserById,
    updateUser,
    getUserStats
};
