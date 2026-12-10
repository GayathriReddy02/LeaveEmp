const express = require("express");

const authController = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/register", authController.register);

router.post("/login", authController.login);

router.get("/me", authMiddleware, authController.getCurrentUser);

router.get(
  "/admin-test",
  authMiddleware,
  roleMiddleware("Admin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Admin",
    });
  },
);

module.exports = router;
