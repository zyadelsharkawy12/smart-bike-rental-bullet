
const pool = require("../config/db");

// Helper to create errors with HTTP status codes
function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Create a new damage report
async function createReport({ user_id, bike_id, rental_id, description }) {

    // Check whether the bike exists
    const bikeResult = await pool.query(
        "SELECT bike_id FROM bikes WHERE bike_id = $1",
        [bike_id]
    );

    if (bikeResult.rows.length === 0) {
        throw createError(404, "Bike not found.");
    }

    // Check rental if rental_id was provided
    if (rental_id !== null && rental_id !== undefined) {

        const rentalResult = await pool.query(
            `SELECT rental_id, user_id, bike_id
             FROM rentals
             WHERE rental_id = $1`,
            [rental_id]
        );

        if (rentalResult.rows.length === 0) {
            throw createError(404, "Rental not found.");
        }

        const rental = rentalResult.rows[0];

        // Check rental ownership
        if (Number(rental.user_id) !== Number(user_id)) {
            throw createError(
                403,
                "You cannot submit a report using another user's rental."
            );
        }

        // Check that the rental belongs to the reported bike
        if (Number(rental.bike_id) !== Number(bike_id)) {
            throw createError(
                400,
                "The rental does not belong to the specified bike."
            );
        }
    }

    // Insert the damage report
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
