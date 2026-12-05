
function errorHandler(err, req, res, next) {
    console.error("Server Error:", err);

    const statusCode = err.status || err.statusCode || 500;

    const message = statusCode >= 500
        ? "Internal Server Error"
        : err.message || "Request failed";

    if (res.headersSent) {
        return next(err);
    }

    return res.status(statusCode).json({
        success: false,
        message
    });
}

module.exports = errorHandler;
