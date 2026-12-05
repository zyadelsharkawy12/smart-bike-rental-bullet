
const pool = require("../config/db");

// Get fleet statistics
async function getAdminStats() {
    const query = `
        SELECT
            (SELECT COUNT(*) FROM bikes) AS total_bikes,

            (SELECT COUNT(*) FROM bikes
             WHERE bike_status = 'available') AS available_bikes,

            (SELECT COUNT(*) FROM bikes
             WHERE bike_status = 'rented') AS rented_bikes,

            (SELECT COUNT(*) FROM bikes
             WHERE bike_status = 'maintenance') AS maintenance_bikes,

            (SELECT COUNT(*) FROM stations) AS total_stations,

            (SELECT COUNT(*) FROM rentals
             WHERE rental_status = 'active') AS active_rentals,

            (SELECT COUNT(*) FROM damage_reports
             WHERE report_status = 'pending') AS pending_reports;
    `;

    const result = await pool.query(query);
    return result.rows[0];
}

module.exports = {
    getAdminStats
};
