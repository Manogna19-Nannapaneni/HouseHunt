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
    const isDocument = file.mimetype === "application/pdf" ||
      file.fieldname === "documents";
    return {
      folder: isDocument ? "househunt/documents" : "househunt/properties",
      public_id: `${file.fieldname}_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      resource_type: isDocument ? "raw" : "image",
    };
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = { cloudinary, upload };