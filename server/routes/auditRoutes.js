const express = require("express");

const auditController = require("../controllers/auditController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Admin"),
  auditController.getAuditLogs,
);

module.exports = router;
