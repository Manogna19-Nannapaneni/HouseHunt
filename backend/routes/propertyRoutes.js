const express = require("express");
const router = express.Router();
const {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
} = require("../controllers/propertyController");
const { protect } = require("../middlewares/authMiddleware");

let upload;
try {
  const cloudinaryConfig = require("../config/cloudinary");
  upload = cloudinaryConfig.upload;
  console.log("✅ Cloudinary upload middleware loaded");
} catch (err) {
  console.error("❌ Cloudinary config error:", err.message);
}

router.get("/", getAllProperties);
router.get("/my-properties", protect, getMyProperties);
router.get("/:id", getPropertyById);

router.post("/", protect, (req, res, next) => {
  upload.array("images", 10)(req, res, (err) => {
    if (err) {
      console.error("❌ Multer/Cloudinary upload error:", err);
      return res.status(500).json({ message: err.message || "Image upload failed" });
    }
    next();
  });
}, createProperty);

router.put("/:id", protect, updateProperty);
router.delete("/:id", protect, deleteProperty);

router.put("/:id/images", protect, (req, res, next) => {
  upload.array("images", 10)(req, res, (err) => {
    if (err) {
      console.error("❌ Image update error:", err);
      return res.status(500).json({ message: err.message || "Image upload failed" });
    }
    next();
  });
}, async (req, res) => {
  try {
    const Property = require("../schemas/Property");
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });

    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const newImages = req.files?.map((file) => ({
      imageUrl: file.path,
      publicId: file.filename,
    })) || [];

    property.images = [...property.images, ...newImages];
    await property.save();

    res.json({ message: "Images updated", property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Add document upload route
router.post("/:id/documents", protect, (req, res, next) => {
  upload.array("documents", 5)(req, res, (err) => {
    if (err) {
      return res.status(500).json({ message: err.message || "Document upload failed" });
    }
    next();
  });
}, async (req, res) => {
  try {
    const Property = require("../schemas/Property");
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });
    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const newDocs = req.files?.map((file) => ({
      documentUrl: file.path,
      publicId: file.filename,
      documentName: file.originalname,
    })) || [];
    property.documents = [...(property.documents || []), ...newDocs];
    await property.save();
    res.json({ message: "Documents uploaded", property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;