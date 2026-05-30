const mongoose = require("mongoose");

const userModel = mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    set: function (value) {
      return value.charAt(0).toUpperCase() + value.slice(1);
    },
  },
  email: {
    type: String,
    required: [true, "email is required"],
  },
  password: {
    type: String,
    required: [true, "password is required"],
  },
  role: {
    type: String,
    default: "user",
  },

  propertyAccess: {
    type: Boolean,
    default: false,
  },

  requestStatus: {
    type: String,
    default: "none",
  },
}, {
  strict: false,
});

const userSchema = mongoose.model("user", userModel);

module.exports = userSchema;
