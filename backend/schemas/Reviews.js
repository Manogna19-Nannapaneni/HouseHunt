const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        userName: { type: String, required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, required: true, trim: true },
    },
    { timestamps: true }
);

// One review per user per property
reviewSchema.index({ propertyId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);