const express = require("express");

const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const auditMiddleware = require("../middleware/auditMiddleware");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("Admin"),
  userController.createUser,
);

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Admin"),
  userController.getUsers,
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin"),
  userController.updateUser,
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("Admin"),
  auditMiddleware("Created User", "Users"),
  userController.createUser,
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin"),
  auditMiddleware("Updated User", "Users"),
  userController.updateUser,
);

module.exports = router;
