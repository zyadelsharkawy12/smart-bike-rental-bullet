
const reportsService = require("../services/reports.service");

// Submit a damage report
async function createReport(req, res, next) {
    try {
        const { bike_id, rental_id, description } = req.body;

        // Validate bike_id
        if (
            bike_id === undefined ||
            bike_id === null ||
            !Number.isInteger(Number(bike_id)) ||
            Number(bike_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "bike_id must be a valid positive integer."
            });
        }

        // Validate rental_id if provided
        if (
            rental_id !== undefined &&
            rental_id !== null &&
            rental_id !== "" &&
            (
                !Number.isInteger(Number(rental_id)) ||
                Number(rental_id) <= 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "rental_id must be a valid positive integer."
            });
        }

        // Validate description
        if (
            typeof description !== "string" ||
            description.trim().length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Description cannot be empty."
            });
        }

        const report = await reportsService.createReport({
            user_id: req.user.user_id,
            bike_id: Number(bike_id),
            rental_id: rental_id ? Number(rental_id) : null,
            description: description.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Damage report submitted successfully.",
            data: report
        });

    } catch (error) {
        next(error);
    }
}

// Get all damage reports (Admin only)
async function getAllReports(req, res, next) {
    try {
        const reports = await reportsService.getAllReports();

        return res.status(200).json({
            success: true,
            data: reports
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createReport,
    getAllReports
};
