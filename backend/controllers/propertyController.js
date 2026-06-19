const Property = require("../schemas/Property");
const { cloudinary } = require("../config/cloudinary");

// @route GET /api/properties — public, only approved
const getAllProperties = async (req, res) => {
  try {
    const {
      propertyType, propertyAdType, location,
      minPrice, maxPrice, page = 1, limit = 9, sortBy = "newest"
    } = req.query;

    const filter = { isActive: true, status: "approved" };

    if (propertyType) filter.propertyType = propertyType;
    if (propertyAdType) filter.propertyAdType = propertyAdType;
    if (location) filter.propertyAddress = { $regex: location, $options: "i" };
    if (minPrice || maxPrice) {
      filter.propertyAmt = {};
      if (minPrice) filter.propertyAmt.$gte = Number(minPrice);
      if (maxPrice) filter.propertyAmt.$lte = Number(maxPrice);
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sortBy === "oldest") sortOption = { createdAt: 1 };
    if (sortBy === "price_low") sortOption = { propertyAmt: 1 };
    if (sortBy === "price_high") sortOption = { propertyAmt: -1 };

    const total = await Property.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);
    const properties = await Property.find(filter)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ properties, currentPage: Number(page), totalPages, total });
  } catch (err) {
    console.error("getAllProperties error:", err);
    res.status(500).json({ message: err.message });
  }
};
// @route GET /api/properties/:id
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });
    res.json(property);
  } catch (err) {
    console.error("getPropertyById error:", err);
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/properties — status defaults to pending
const createProperty = async (req, res) => {
  try {
    console.log("Body:", req.body);
    console.log("Files:", req.files);

    const {
      propertyType,
      propertyAdType,
      propertyAddress,
      propertyAmt,
      additionalInfo,
      contactNumber,
    } = req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please upload at least one image" });
    }

    const images = req.files.map((file) => ({
      imageUrl: file.path,
      publicId: file.filename,
    }));

    const property = await Property.create({
      ownerId: req.user._id,
      ownerName: req.user.name,
      propertyType,
      propertyAdType,
      propertyAddress,
      propertyAmt: Number(propertyAmt),
      additionalInfo,
      contactNumber,
      images,
      status: "pending",
    });

    res.status(201).json(property);
  } catch (err) {
    console.error("createProperty error:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/properties/:id
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });
    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const updated = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    console.error("updateProperty error:", err);
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/properties/:id
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });

    if (!req.user) return res.status(401).json({ message: "Not authorized" });

    const isOwner = property.ownerId && property.ownerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Not authorized" });

    for (const img of property.images) {
      try {
        await cloudinary.uploader.destroy(img.publicId);
      } catch (cloudErr) {
        console.warn("Cloudinary delete warning:", cloudErr.message);
      }
    }

    await property.deleteOne();
    res.json({ message: "Property deleted" });
  } catch (err) {
    console.error("deleteProperty error:", err);
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/properties/my-properties
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
    res.json(properties);
  } catch (err) {
    console.error("getMyProperties error:", err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
};