const authService = require("../services/authService");
const {
  validateRegister,
  validateLogin,
} = require("../validators/userValidator");

const register = async (req, res) => {
  try {
    const validationError = validateRegister(req.body || {});

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const result = await authService.register(req.body);

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    return res.status(200).json({
      message: "Registration successful. Please login.",
      user: result.user,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed",
    });
  }
};

const login = async (req, res) => {
  try {
    const validationError = validateLogin(req.body || {});

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const result = await authService.login(req.body);

    if (!result) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    return res.status(200).json({
      message: "Login successful",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
    });
  }
};

const getCurrentUser = (req, res) => {
  const user = authService.getCurrentUser(req.user);

  return res.status(200).json({
    user,
  });
};

module.exports = { register, login, getCurrentUser };
