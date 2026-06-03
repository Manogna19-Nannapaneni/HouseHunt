const User = require("../schemas/User");

// @route GET /api/users/profile
const getProfile = async (req, res) => {
  res.json(req.user);
};

// @route PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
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

module.exports = { getProfile, updateProfile, requestPropertyAccess };
