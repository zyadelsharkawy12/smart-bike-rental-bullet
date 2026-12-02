js
// src/middleware/deviceAuth.js
// Checks that a request comes from a bike lock or GPS device.
// The device sends the header  x-device-key: <DEVICE_KEY from .env>

function deviceAuth(req, res, next) {
  const key = req.headers['x-device-key'];
  if (!key || key !== process.env.DEVICE_KEY) {
    return res.status(401).json({ error: 'Invalid or missing device key' });
  }
  next();
}

module.exports = deviceAuth;
