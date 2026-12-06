const express = require('express');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/:eventId', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (new Date(event.date) < new Date()) return res.status(400).json({ message: 'This event has already passed' });

    const existing = await Booking.findOne({ user: req.user._id, event: event._id });
    if (existing?.status === 'confirmed') return res.status(409).json({ message: 'You already booked this event' });

    const booked = await Booking.countDocuments({ event: event._id, status: 'confirmed' });
    if (booked >= event.capacity) return res.status(400).json({ message: 'Sorry, this event is full' });

    let booking;
    if (existing) {
      existing.status = 'confirmed';
      booking = await existing.save();
    } else {
      booking = await Booking.create({ user: req.user._id, event: event._id });
    }
    res.status(201).json({ message: 'Booking confirmed', booking });
  } catch (error) { res.status(500).json({ message: 'Could not complete booking' }); }
});

router.get('/mine/list', protect, async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id }).populate('event').sort({ createdAt: -1 });
  res.json(bookings);
});

router.patch('/:id/cancel', protect, async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  booking.status = 'cancelled';
  await booking.save();
  res.json({ message: 'Booking cancelled', booking });
});

router.get('/event/:eventId/participants', protect, adminOnly, async (req, res) => {
  const bookings = await Booking.find({ event: req.params.eventId, status: 'confirmed' }).populate('user', 'name email');
  res.json(bookings);
});

module.exports = router;
