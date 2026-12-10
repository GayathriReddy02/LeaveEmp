const userService = require("../services/userService");

const {
  validateCreateUser,
  validateUpdateUser,
} = require("../validators/userValidator");

// Create user
const createUser = async (req, res) => {
  try {
    const validationError = validateCreateUser(req.body || {});

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const result = await userService.createUser(req.body);

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    return res.status(201).json({
      message: "User created successfully",
      user: result.user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to create user",
    });
  }
};

// Get all users
const getUsers = async (req, res) => {
  try {
    const users = await userService.getUsers();

    return res.status(200).json({
      message: "Users fetched successfully",
      users,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch users",
    });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return res.status(400).json({
        message: "Invalid request body",
      });
    }

    const allowedFields = ["name", "email", "role", "managerId", "isActive"];

    const fields = Object.keys(data);

    if (
      fields.length === 0 ||
      fields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        message: "Invalid update fields",
      });
    }

    const validationError = validateUpdateUser(data);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const result = await userService.updateUser(id, data);

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    return res.status(200).json({
      message: "User updated successfully",
      user: result.user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to update user",
    });
  }
};

module.exports = {
  createUser,
  getUsers,
  updateUser,
};
