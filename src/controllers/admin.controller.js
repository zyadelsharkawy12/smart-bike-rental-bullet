
const adminService = require("../services/admin.service");

// Get fleet statistics (Admin only)
async function getAdminStats(req, res, next) {
    try {
        const stats = await adminService.getAdminStats();

        return res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAdminStats
};
