const stationsService = require("../services/stations.service");

// GET all stations
async function getAllStations(req, res, next) {
    try {
        const stations = await stationsService.getAllStations();

        return res.status(200).json({
            success: true,
            count: stations.length,
            data: stations
        });
    } catch (error) {
        next(error);
    }
}

// POST create station
async function createStation(req, res, next) {
    try {
        const station = await stationsService.createStation(
            req.body,
            req.user.user_id
        );

        return res.status(201).json({
            success: true,
            message: "Station created successfully",
            data: station
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllStations,
    createStation
};