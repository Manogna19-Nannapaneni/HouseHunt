const User = require("../schemas/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// @route POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, phone, gender, dob, city, state } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, password: hashed,
      phone: phone || "",
      gender: gender || "",
      dob: dob || "",
      city: city || "",
      state: state || "",
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "30d" });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      gender: user.gender || "",
      dob: user.dob || "",
      city: user.city || "",
      state: user.state || "",
      bio: user.bio || "",
      role: user.role,
      createdAt: user.createdAt,
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "30d" });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      gender: user.gender || "",
      dob: user.dob || "",
      city: user.city || "",
      state: user.state || "",
      bio: user.bio || "",
      role: user.role,
      createdAt: user.createdAt,
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login };