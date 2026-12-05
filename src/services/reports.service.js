const pool = require("../config/db");

// Create a new damage report
async function createReport({ user_id, bike_id, rental_id, description }) {
    const query = `
        INSERT INTO damage_reports
        (user_id, bike_id, rental_id, description)
        VALUES ($1, $2, $3, $4)
        RETURNING *;
    `;

    const values = [user_id, bike_id, rental_id, description];

    const result = await pool.query(query, values);
    return result.rows[0];
}

// Get all damage reports
async function getAllReports() {
    const query = `
       SELECT
    dr.damage_report_id,
    dr.user_id,
    u.full_name AS reported_by,
    dr.bike_id,
    b.qr_code,
    dr.rental_id,
    dr.description,
    dr.report_status,
    dr.reported_at,
    dr.reviewed_by_user_id,
    dr.resolved_at
FROM damage_reports dr
JOIN users u ON dr.user_id = u.user_id
JOIN bikes b ON dr.bike_id = b.bike_id
ORDER BY dr.reported_at DESC;
    `;

    const result = await pool.query(query);
    return result.rows;
}

module.exports = {
    createReport,
    getAllReports
};