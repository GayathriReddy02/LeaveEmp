const User = require("../models/User");

const { isObjectIdOrHexString } = require("mongoose");

// Create User
const createUser = async (data) => {
  const { name, email, role = "Employee", managerId = null } = data;

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    return {
      error: "Email already exists",
      status: 409,
    };
  }

  if (!["Employee", "Manager"].includes(role)) {
    return {
      error: "Invalid role",
      status: 400,
    };
  }

  if (managerId !== null) {
    if (!isObjectIdOrHexString(managerId)) {
      return {
        error: "Invalid manager ID",
        status: 400,
      };
    }

    const manager = await User.findOne({
      _id: managerId,
      role: "Manager",
      isActive: true,
    });

    if (!manager) {
      return {
        error: "Manager not found or inactive",
        status: 400,
      };
    }
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    role,
    managerId,
    password: null,
    isRegistered: false,
    isActive: true,
  });

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      managerId: user.managerId,
      isActive: user.isActive,
      isRegistered: user.isRegistered,
    },
  };
};

// Get All Users
const getUsers = async () => {
  const users = await User.find()
    .select("-password")
    .populate("managerId", "name email")
    .sort({ createdAt: -1 });

  return users;
};

// Update User
const updateUser = async (id, data) => {
  if (!isObjectIdOrHexString(id)) {
    return { error: "Invalid user ID", status: 400 };
  }

  const user = await User.findById(id);

  if (!user) {
    return { error: "User not found", status: 404 };
  }

  if (user.role === "Admin") {
    return {
      error: "Admin account cannot be modified here",
      status: 403,
    };
  }

  const { name, email, role, managerId, isActive } = data;

  if (name !== undefined) {
    user.name = name.trim();
  }

  if (email !== undefined) {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: id },
    });

    if (existingUser) {
      return { error: "Email already exists", status: 409 };
    }

    user.email = normalizedEmail;
  }

  // Protect managers who have assigned employees
  if (user.role === "Manager" && (role === "Employee" || isActive === false)) {
    const hasTeam = await User.exists({
      managerId: user._id,
    });

    if (hasTeam) {
      return {
        error: "Reassign team members before modifying this manager",
        status: 400,
      };
    }
  }

  if (role !== undefined) {
    user.role = role;
  }

  // Update reporting manager
  if (managerId !== undefined) {
    if (managerId === null || managerId === "") {
      user.managerId = null;
    } else {
      if (!isObjectIdOrHexString(managerId)) {
        return {
          error: "Invalid manager ID",
          status: 400,
        };
      }

      // Prevent circular reporting
      let currentId = managerId;

      const visited = new Set();

      while (currentId) {
        const key = currentId.toString();

        if (user._id.equals(currentId) || visited.has(key)) {
          return {
            error: "Invalid reporting hierarchy",
            status: 400,
          };
        }

        visited.add(key);

        const manager = await User.findOne({
          _id: currentId,
          role: "Manager",
          isActive: true,
        });

        if (!manager) {
          return {
            error: "Manager not found or inactive",
            status: 400,
          };
        }

        currentId = manager.managerId;
      }

      user.managerId = managerId;
    }
  }

  if (isActive !== undefined) {
    user.isActive = isActive;
  }

  await user.save();

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      managerId: user.managerId,
      isActive: user.isActive,
    },
  };
};

const getTeamLeaves = async (managerId) => {
  const leaves = await Leave.find({
    managerId: managerId,
  })
    .populate("employeeId", "name email role")
    .populate("leaveTypeId", "name annualAllowance")
    .populate("managerId", "name email")
    .sort({ createdAt: -1 });

  return leaves;
};

module.exports = {
  createUser,
  getUsers,
  updateUser,
  getTeamLeaves,
};
