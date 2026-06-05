const User = require("../schemas/User");

// @route GET /api/users/profile
const getProfile = async (req, res) => {
  res.json(req.user);
};

// @route PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/users/request-access
const requestPropertyAccess = async (req, res) => {
  try {
    if (req.user.requestStatus === "pending") {
      return res.status(400).json({ message: "Request already pending" });
    }
    if (req.user.propertyAccess) {
      return res.status(400).json({ message: "Already have property access" });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { requestStatus: "pending" },
      { new: true }
    ).select("-password");
    res.json({ message: "Request submitted", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/users/wishlist/:propertyId
const toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const propertyId = req.params.propertyId;

    const index = user.wishlist.indexOf(propertyId);
    if (index === -1) {
      user.wishlist.push(propertyId);
      await user.save();
      res.json({ message: "Added to wishlist", wishlist: user.wishlist });
    } else {
      user.wishlist.splice(index, 1);
      await user.save();
      res.json({ message: "Removed from wishlist", wishlist: user.wishlist });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/wishlist
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "wishlist",
      "propertyType propertyAdType propertyAddress propertyAmt images ownerName"
    );
    res.json(user.wishlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  requestPropertyAccess,
  toggleWishlist,
  getWishlist,
};