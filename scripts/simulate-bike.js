js
// scripts/simulate-bike.js
// Simulated bike device (Member 8, US-008).
// Polls the smart lock status and sends a changing GPS position every 5 seconds.
// Run it while the API is running:   node scripts/simulate-bike.js 1   (1 = bike id)

require('dotenv').config();

const BIKE_ID = process.argv[2] || 1;
const BASE = `http://localhost:${process.env.PORT || 3000}/api/bikes/${BIKE_ID}`;
const headers = { 'Content-Type': 'application/json', 'x-device-key': process.env.DEVICE_KEY };

let lat = 30.0262;  // start near GIU, New Cairo
let lng = 31.7195;

async function tick() {
  try {
    // Smart lock: ask the API whether the lock should be open or shut
    const status = await (await fetch(`${BASE}/lock-status`, { headers })).json();
    console.log(`Lock: ${status.lock_state} -> relay ${status.command === 'unlock' ? 'OPEN' : 'SHUT'}`);

    // GPS: move the bike a little and send the new position
    lat += 0.0002;
    lng += 0.0001;
    const loc = await (await fetch(`${BASE}/location`, {
      method: 'POST', headers, body: JSON.stringify({ lat, lng }),
    })).json();
    console.log(`GPS sent: ${loc.lat}, ${loc.lng} at ${loc.location_updated_at}`);
  } catch (err) {
    console.error('Device error:', err.message);
  }
}

tick();
setInterval(tick, 5000); // every 5 seconds
