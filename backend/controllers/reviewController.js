const Review = require("../schemas/Reviews");
const Booking = require("../schemas/Booking");

// @route GET /api/reviews/:propertyId
const getPropertyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ propertyId: req.params.propertyId })
            .sort({ createdAt: -1 });

        const avgRating = reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;

        res.json({ reviews, avgRating: Math.round(avgRating * 10) / 10, total: reviews.length });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @route POST /api/reviews/:propertyId
const addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;

        if (!rating || !comment) {
            return res.status(400).json({ message: "Rating and comment are required" });
        }

        // Check if user already reviewed
        const existing = await Review.findOne({
            propertyId: req.params.propertyId,
            userId: req.user._id,
        });
        if (existing) {
            return res.status(400).json({ message: "You have already reviewed this property" });
        }

        // Check if user has a booking for this property
        const booking = await Booking.findOne({
            propertyId: req.params.propertyId,
            userId: req.user._id,
        });
        if (!booking) {
            return res.status(403).json({ message: "You can only review properties you have booked" });
        }

        const review = await Review.create({
            propertyId: req.params.propertyId,
            userId: req.user._id,
            userName: req.user.name,
            rating,
            comment,
        });

        res.status(201).json(review);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ message: "You have already reviewed this property" });
        }
        res.status(500).json({ message: err.message });
    }
};

// @route DELETE /api/reviews/:reviewId
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.reviewId);
        if (!review) return res.status(404).json({ message: "Review not found" });

        const isOwner = review.userId.toString() === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await review.deleteOne();
        res.json({ message: "Review deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @route GET /api/reviews/stats
const getReviewStats = async (req, res) => {
    try {
        const total = await Review.countDocuments();
        const satisfied = await Review.countDocuments({ rating: { $gte: 4 } });
        const satisfactionRate = total > 0 ? Math.round((satisfied / total) * 100) : 0;
        res.json({ total, satisfied, satisfactionRate });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getPropertyReviews, addReview, deleteReview, getReviewStats };