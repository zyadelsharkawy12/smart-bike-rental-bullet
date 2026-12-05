
const usersService = require("../../services/users.service");

// Get authenticated user's ID from JWT
function getAuthenticatedUserId(req) {
    const user = req.user || {};

    const userId = user.user_id ?? user.id ?? user.sub;

    if (
        userId === undefined ||
        userId === null ||
        !/^\d+$/.test(String(userId))
    ) {
        const error = new Error("Invalid user ID in token");
        error.status = 401;
        throw error;
    }

    return String(userId);
}

// GET /api/users/me
async function getMe(req, res, next) {
    try {
        const userId = getAuthenticatedUserId(req);

        const user = await usersService.getUserById(userId);

        return res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
}

// PATCH /api/users/me
async function updateMe(req, res, next) {
    try {
        const userId = getAuthenticatedUserId(req);

        const { full_name, phone_number } = req.body;

        if (
            full_name === undefined &&
            phone_number === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide full_name or phone_number"
            });
        }

        const updates = {};

        if (full_name !== undefined) {
            if (
                typeof full_name !== "string" ||
                full_name.trim().length === 0 ||
                full_name.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Name must be between 1 and 100 characters"
                });
            }

            updates.fullName = full_name.trim();
        }

        if (phone_number !== undefined) {
            if (phone_number !== null) {
                if (
                    typeof phone_number !== "string" ||
                    !/^[0-9+\-\s()]{7,20}$/.test(phone_number.trim())
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid phone number"
                    });
                }

                updates.phoneNumber = phone_number.trim();
            } else {
                updates.phoneNumber = null;
            }
        }

        const updatedUser = await usersService.updateUser(
            userId,
            updates
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/users/me/stats
async function getMyStats(req, res, next) {
    try {
        const userId = getAuthenticatedUserId(req);

        const stats = await usersService.getUserStats(userId);

        return res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getMe,
    updateMe,
    getMyStats
};
