const User = require("../schemas/User");
const Property = require("../schemas/Property");
const Booking = require("../schemas/Booking");

// @route GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" }).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/users/:id/approve
const approvePropertyAccess = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { propertyAccess: true, requestStatus: "approved" },
      { new: true }
    ).select("-password");
    res.json({ message: "Access approved", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/users/:id/reject
const rejectPropertyAccess = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { propertyAccess: false, requestStatus: "rejected" },
      { new: true }
    ).select("-password");
    res.json({ message: "Access rejected", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/admin/properties
const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/properties/:id/approve
const approveProperty = async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: "approved", adminNote: req.body.note || "" },
      { new: true }
    );
    if (!property) return res.status(404).json({ message: "Property not found" });
    res.json({ message: "Property approved", property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/properties/:id/reject
const rejectProperty = async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: "rejected", adminNote: req.body.note || "" },
      { new: true }
    );
    if (!property) return res.status(404).json({ message: "Property not found" });
    res.json({ message: "Property rejected", property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/admin/bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("propertyId", "propertyAddress propertyType")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllUsers,
  approvePropertyAccess,
  rejectPropertyAccess,
  getAllProperties,
  approveProperty,
  rejectProperty,
  getAllBookings,
};