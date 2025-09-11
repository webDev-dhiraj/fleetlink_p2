const express = require('express');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const getRideDuration = require('../utils/rideDuration');

const router = express.Router();

// Add vehicle
router.post('/', async (req, res) => {
  try {
    const { name, capacityKg, tyres } = req.body;
    if (!name || !capacityKg || !tyres) return res.status(400).json({ error: 'Missing fields' });
    const vehicle = new Vehicle({ name, capacityKg, tyres });
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get available vehicles
router.get('/available', async (req, res) => {
  try {
    const { capacityRequired, fromPincode, toPincode, startTime } = req.query;
    if (!capacityRequired || !fromPincode || !toPincode || !startTime)
      return res.status(400).json({ error: 'Missing query params' });

    const duration = getRideDuration(fromPincode, toPincode);
    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);

    const vehicles = await Vehicle.find({ capacityKg: { $gte: parseInt(capacityRequired) } });
    const available = [];

    for (let v of vehicles) {
      const overlap = await Booking.findOne({
        vehicleId: v._id,
        $or: [
          { startTime: { $lt: end }, endTime: { $gt: start } }
        ]
      });
      if (!overlap) {
        available.push({ ...v.toObject(), estimatedRideDurationHours: duration });
      }
    }

    res.json(available);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;