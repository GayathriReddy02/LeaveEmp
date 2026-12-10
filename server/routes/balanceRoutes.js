const express = require("express");

const balanceController = require("../controllers/balanceController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "Manager"),
  balanceController.getBalances,
);

module.exports = router;
