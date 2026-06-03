const Booking = require("../schemas/Booking");

// @route POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const { propertyId, phone } = req.body;
    const booking = await Booking.create({
      propertyId,
      userId: req.user._id,
      userName: req.user.name,
      phone,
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
      .populate("propertyId", "propertyAddress propertyType propertyAmt images")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/bookings/property-bookings
// Owner sees all bookings for their properties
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
// Owner approves or rejects a booking
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findById(req.params.id).populate("propertyId");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Only property owner can approve/reject
    if (booking.propertyId.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    booking.bookingStatus = status;
    await booking.save();

    res.json({ message: `Booking ${status}`, booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createBooking, getMyBookings, getPropertyBookings, updateBookingStatus };