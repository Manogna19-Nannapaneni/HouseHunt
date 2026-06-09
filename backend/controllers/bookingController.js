const Booking = require("../schemas/Booking");

// @route GET /api/bookings/booked-slots/:propertyId
const getBookedSlots = async (req, res) => {
  try {
    const bookings = await Booking.find({
      propertyId: req.params.propertyId,
      bookingStatus: { $in: ["Pending", "Approved"] },
    }).select("preferredDate preferredTime");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const { propertyId, phone, preferredDate, preferredTime, message } = req.body;

    if (!preferredDate || !preferredTime) {
      return res.status(400).json({ message: "Please select a date and time slot" });
    }

    const slotTaken = await Booking.findOne({
      propertyId,
      preferredDate,
      preferredTime,
      bookingStatus: { $in: ["Pending", "Approved"] },
    });
    if (slotTaken) {
      return res.status(400).json({ message: "This time slot is already booked. Please choose another." });
    }

    const existing = await Booking.findOne({
      propertyId,
      userId: req.user._id,
      bookingStatus: "Pending",
    });
    if (existing) {
      return res.status(400).json({ message: "You already have a pending booking for this property" });
    }

    const booking = await Booking.create({
      propertyId,
      userId: req.user._id,
      userName: req.user.name,
      phone,
      preferredDate,
      preferredTime,
      message,
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/bookings/my-bookings
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate("propertyId", "propertyAddress propertyType propertyAmt images contactNumber ownerName")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/bookings/property-bookings
const getPropertyBookings = async (req, res) => {
  try {
    const Property = require("../schemas/Property");
    const myProperties = await Property.find({ ownerId: req.user._id }).select("_id");
    const propertyIds = myProperties.map((p) => p._id);
    const bookings = await Booking.find({ propertyId: { $in: propertyIds } })
      .populate("propertyId", "propertyAddress propertyType propertyAmt images")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/bookings/:id/status
const updateBookingStatus = async (req, res) => {
  try {
    const { status, ownerReply } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const Property = require("../schemas/Property");
    const property = await Property.findById(booking.propertyId);

    if (!property) return res.status(404).json({ message: "Property not found" });

    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    booking.bookingStatus = status;
    booking.ownerReply = ownerReply || "";
    await booking.save();

    res.json({ message: `Booking ${status}`, booking });
  } catch (err) {
    console.error("updateBookingStatus error:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/bookings/:id/reschedule
const rescheduleBooking = async (req, res) => {
  try {
    const { preferredDate, preferredTime } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    if (booking.bookingStatus !== "Pending") {
      return res.status(400).json({ message: "Only pending bookings can be rescheduled" });
    }

    const slotTaken = await Booking.findOne({
      propertyId: booking.propertyId,
      preferredDate,
      preferredTime,
      bookingStatus: { $in: ["Pending", "Approved"] },
      _id: { $ne: booking._id },
    });
    if (slotTaken) {
      return res.status(400).json({ message: "This time slot is already booked." });
    }

    booking.preferredDate = preferredDate;
    booking.preferredTime = preferredTime;
    booking.ownerReply = "";
    await booking.save();
    res.json({ message: "Booking rescheduled!", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/bookings/:id/cancel
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    if (booking.bookingStatus !== "Pending") {
      return res.status(400).json({ message: "Only pending bookings can be cancelled" });
    }
    await booking.deleteOne();
    res.json({ message: "Booking cancelled" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getBookedSlots,
  createBooking,
  getMyBookings,
  getPropertyBookings,
  updateBookingStatus,
  rescheduleBooking,
  cancelBooking,
};