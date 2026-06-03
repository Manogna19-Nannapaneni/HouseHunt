const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: "househunt/properties",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      public_id: `property_${Date.now()}_${file.originalname.split(".")[0]}`,
    };
  },
});

const upload = multer({ storage });

module.exports = { cloudinary, upload };