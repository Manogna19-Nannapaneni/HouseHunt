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
const { protect, propertyAccessOnly } = require("../middlewares/authMiddleware");

// Import upload separately with error handling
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

router.post("/", protect, propertyAccessOnly, (req, res, next) => {
  upload.array("images", 10)(req, res, (err) => {
    if (err) {
      console.error("❌ Multer/Cloudinary upload error:", err);
      return res.status(500).json({ message: err.message || "Image upload failed" });
    }
    next();
  });
}, createProperty);

router.put("/:id", protect, propertyAccessOnly, updateProperty);
router.delete("/:id", protect, deleteProperty);

module.exports = router;