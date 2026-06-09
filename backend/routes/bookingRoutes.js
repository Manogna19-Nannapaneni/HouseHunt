const express = require("express");
const router = express.Router();
const {
    getBookedSlots,
    createBooking,
    getMyBookings,
    getPropertyBookings,
    updateBookingStatus,
    rescheduleBooking,
    cancelBooking,
} = require("../controllers/bookingController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/booked-slots/:propertyId", getBookedSlots);
router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getMyBookings);
router.get("/property-bookings", protect, getPropertyBookings);
router.put("/:id/status", protect, updateBookingStatus);
router.put("/:id/reschedule", protect, rescheduleBooking);
router.delete("/:id/cancel", protect, cancelBooking);

module.exports = router;