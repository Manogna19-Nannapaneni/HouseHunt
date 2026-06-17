const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getAllProperties,
  approveProperty,
  rejectProperty,
  getAllBookings,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.use(protect, adminOnly);

router.get("/users", getAllUsers);
router.get("/properties", getAllProperties);
router.put("/properties/:id/approve", approveProperty);
router.put("/properties/:id/reject", rejectProperty);
router.get("/bookings", getAllBookings);
// Add after existing routes
router.put("/properties/:id/checklist", async (req, res) => {
  try {
    const Property = require("../schemas/Property");
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { verificationChecklist: req.body },
      { new: true }
    );
    res.json({ message: "Checklist updated", property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;