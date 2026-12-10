const express = require("express");

const leaveTypeController = require("../controllers/leaveTypeController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");
const auditMiddleware = require("../middleware/auditMiddleware");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("Admin"),
  leaveTypeController.createLeaveType,
);

router.get("/", authMiddleware, leaveTypeController.getLeaveTypes);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin"),
  leaveTypeController.updateLeaveType,
);

module.exports = router;
