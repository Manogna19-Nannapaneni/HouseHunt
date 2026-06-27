const express = require("express");
const router = express.Router();
const { getPropertyReviews, addReview, deleteReview, getReviewStats } = require("../controllers/reviewController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/stats", getReviewStats);
router.get("/:propertyId", getPropertyReviews);
router.post("/:propertyId", protect, addReview);
router.delete("/:reviewId", protect, deleteReview);

module.exports = router;