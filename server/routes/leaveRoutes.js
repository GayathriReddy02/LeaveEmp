const express = require("express");

const leaveController = require("../controllers/leaveController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const auditMiddleware = require("../middleware/auditMiddleware");

const router = express.Router();

// Apply Leave
router.post(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "Manager"),
  auditMiddleware("Applied Leave", "Leaves"),
  leaveController.applyLeave,
);

// My Leaves
router.get(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "Manager"),
  leaveController.getMyLeaves,
);

// Team Leaves and Admin Approvals
router.get(
  "/team",
  authMiddleware,
  roleMiddleware("Manager", "Admin"),
  leaveController.getTeamLeaves,
);

// Approve, Reject or Cancel Leave
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("Employee", "Manager", "Admin"),

  auditMiddleware((req) => `${req.body.status} Leave`, "Leaves"),

  leaveController.updateLeaveStatus,
);

module.exports = router;
