const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Register existing employee
const register = async (data) => {
  const { email, password } = data;

  const normalizedEmail = email.trim().toLowerCase();

  // Check whether Admin has added the employee
  const existingUser = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  if (!existingUser) {
    return {
      error: "This email has not been added by your Admin",
      status: 404,
    };
  }

  // Check account status
  if (!existingUser.isActive) {
    return {
      error: "Your account is inactive. Contact your Admin",
      status: 403,
    };
  }

  // Check role
  if (!["Employee", "Manager"].includes(existingUser.role)) {
    return {
      error: "Registration is not allowed for this account",
      status: 403,
    };
  }

  // Prevent duplicate registration
  if (existingUser.isRegistered || existingUser.password) {
    return {
      error: "You are already registered. Please login",
      status: 409,
    };
  }

  // Hash the employee password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Update existing user
  const user = await User.findOneAndUpdate(
    {
      _id: existingUser._id,
      email: normalizedEmail,
      isActive: true,
      isRegistered: false,
      password: null,
      role: {
        $in: ["Employee", "Manager"],
      },
    },
    {
      $set: {
        password: hashedPassword,
        isRegistered: true,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!user) {
    return {
      error: "Unable to complete registration",
      status: 409,
    };
  }

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isRegistered: user.isRegistered,
    },
  };
};

// Login
const login = async (data) => {
  const { email, password } = data;

  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  // Check account status
  if (!user || !user.isActive || !user.isRegistered || !user.password) {
    return null;
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return null;
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN,
    },
  );

  return {
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isRegistered: user.isRegistered,
    },
  };
};

// Get current logged-in user
const getCurrentUser = (user) => {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    managerId: user.managerId,
    isActive: user.isActive,
    isRegistered: user.isRegistered,
  };
};

module.exports = {
  register,
  login,
  getCurrentUser,
};
