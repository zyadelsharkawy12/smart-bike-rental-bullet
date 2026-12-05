const reportsService = require("../services/reports.service");

// Submit a damage report
async function createReport(req, res, next) {
    try {
        const { bike_id, rental_id, description } = req.body;

        if (!bike_id || !description) {
            return res.status(400).json({
                success: false,
                message: "bike_id and description are required"
            });
        }

        const report = await reportsService.createReport({
            user_id: req.user.user_id,
            bike_id,
            rental_id: rental_id || null,
            description
        });

        return res.status(201).json({
            success: true,
            message: "Damage report submitted successfully",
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