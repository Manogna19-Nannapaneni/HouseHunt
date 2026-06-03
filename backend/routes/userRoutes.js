const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, requestPropertyAccess } = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.post("/request-access", protect, requestPropertyAccess);

module.exports = router;
