const express = require("express");
const router = express.Router();
const {
    createBooking,
    getMyBookings,
    getPropertyBookings,
    updateBookingStatus,
} = require("../controllers/bookingController");
const { protect } = require("../middlewares/authMiddleware");

router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getMyBookings);
router.get("/property-bookings", protect, getPropertyBookings);
router.put("/:id/status", protect, updateBookingStatus);

module.exports = router;