const updateProfile = async (req, res) => {
  try {
    const { name, phone, gender, dob, city, state, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, gender, dob, city, state, bio },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};