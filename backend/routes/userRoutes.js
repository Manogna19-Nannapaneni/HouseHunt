const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  requestPropertyAccess,
  toggleWishlist,
  getWishlist,
} = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.post("/request-access", protect, requestPropertyAccess);
router.post("/wishlist/:propertyId", protect, toggleWishlist);
router.get("/wishlist", protect, getWishlist);

module.exports = router;