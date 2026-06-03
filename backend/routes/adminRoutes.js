const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  approvePropertyAccess,
  rejectPropertyAccess,
  getAllProperties,
  getAllBookings,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.use(protect, adminOnly); // All admin routes require auth + admin role

router.get("/users", getAllUsers);
router.put("/users/:id/approve", approvePropertyAccess);
router.put("/users/:id/reject", rejectPropertyAccess);
router.get("/properties", getAllProperties);
router.get("/bookings", getAllBookings);

module.exports = router;
