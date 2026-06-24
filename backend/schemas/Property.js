const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ownerName: { type: String, required: true },
    propertyType: {
      type: String,
      enum: ["House", "Apartment", "Villa", "Commercial"],
      required: true,
    },
    propertyAdType: {
      type: String,
      enum: ["Rent", "Sale", "Lease"],
      required: true,
    },
    propertyAddress: { type: String, required: true },
    propertyAmt: { type: Number, required: true },
    area: { type: Number },
    furnishing: {
      type: String,
      enum: ["Unfurnished", "Semi Furnished", "Fully Furnished"],
      default: "Unfurnished",
    },
    facing: { type: String, default: "" },
    floorNumber: { type: Number },
    totalFloors: { type: Number },
    parking: { type: String, default: "No" },
    availableFrom: { type: String, default: "" },
    amenities: [{ type: String }],
    images: [
      {
        imageUrl: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    documents: [
      {
        documentUrl: { type: String, required: true },
        publicId: { type: String, required: true },
        documentName: { type: String, required: true },
      },
    ],
    additionalInfo: { type: String },
    contactNumber: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    adminNote: { type: String, default: "" },
    verificationChecklist: {
      imagesGenuine: { type: Boolean, default: false },
      addressVerified: { type: Boolean, default: false },
      priceReasonable: { type: Boolean, default: false },
      contactVerified: { type: Boolean, default: false },
      documentsVerified: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Property", propertySchema);