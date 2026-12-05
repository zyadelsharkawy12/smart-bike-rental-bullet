
const pool = require("../config/db");

// Get all stations with the number of available bikes
async function getAllStations() {
    const query = `
        SELECT
            s.*,
            COUNT(b.bike_id) AS free_bikes
        FROM stations s
        LEFT JOIN bikes b
            ON s.station_id = b.station_id
            AND b.bike_status = 'available'
        WHERE s.station_status = 'active'
        GROUP BY s.station_id
        ORDER BY s.station_id;
    `;

    const result = await pool.query(query);

    return result.rows;
}
// Create a new station
async function createStation(stationData, userId) {
    const {
        station_name,
        location_description,
        latitude,
        longitude,
        capacity
    } = stationData;

    const query = `
        INSERT INTO stations (
            station_name,
            location_description,
            latitude,
            longitude,
            capacity,
            updated_by_user_id
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;
    `;

    const values = [
        station_name,
        location_description,
        latitude,
        longitude,
        capacity,
        userId
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
}
module.exports = {
    getAllStations,
    createStation
};
