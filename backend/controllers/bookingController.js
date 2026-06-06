const Booking = require("../schemas/Booking");

// @route POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const { propertyId, phone, preferredDate, preferredTime, message } = req.body;

    if (!preferredDate || !preferredTime) {
      return res.status(400).json({ message: "Please select a date and time slot" });
    }

    // Check if user already has a pending booking for this property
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

    const booking = await Booking.findById(req.params.id).populate("propertyId");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.propertyId.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    booking.bookingStatus = status;
    booking.ownerReply = ownerReply || "";
    await booking.save();

    res.json({ message: `Booking ${status}`, booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createBooking, getMyBookings, getPropertyBookings, updateBookingStatus };