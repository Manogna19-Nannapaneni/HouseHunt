const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  approvePropertyAccess,
  rejectPropertyAccess,
  getAllProperties,
  approveProperty,
  rejectProperty,
  getAllBookings,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.use(protect, adminOnly);

router.get("/users", getAllUsers);
router.put("/users/:id/approve", approvePropertyAccess);
router.put("/users/:id/reject", rejectPropertyAccess);
router.get("/properties", getAllProperties);
router.put("/properties/:id/approve", approveProperty);
router.put("/properties/:id/reject", rejectProperty);
router.get("/bookings", getAllBookings);

module.exports = router;