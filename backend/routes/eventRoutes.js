const express = require("express");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.search)
      filter.title = { $regex: req.query.search, $options: "i" };
    if (req.query.category) filter.category = req.query.category;
    const events = await Event.find(filter).sort({ date: 1 });
    const counts = await Booking.aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: "$event", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((x) => [String(x._id), x.count]));
    res.json(
      events.map((e) => ({
        ...e.toObject(),
        bookedSeats: countMap.get(String(e._id)) || 0,
      })),
    );
  } catch (error) {
    res.status(500).json({ message: "Could not fetch events" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const bookedSeats = await Booking.countDocuments({
      event: event._id,
      status: "confirmed",
    });
    res.json({ ...event.toObject(), bookedSeats });
  } catch (error) {
    res.status(400).json({ message: "Invalid event ID" });
  }
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.create({
      ...req.body,
      createdBy: req.user._id,
    });

    res.status(201).json(event);
  } catch (error) {
    console.log("CREATE EVENT ERROR:", error);

    res.status(400).json({
      message: "Could not create event",
      error: error.message,
    });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    res.status(400).json({ message: "Could not update event" });
  }
});
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    await Booking.deleteMany({ event: req.params.id });
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(400).json({ message: "Could not delete event" });
  }
});

module.exports = router;
