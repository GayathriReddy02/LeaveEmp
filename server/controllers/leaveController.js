const leaveService = require("../services/leaveService");

// Apply Leave
const applyLeave = async (req, res) => {
  try {
    const userId = req.user._id;

    const result = await leaveService.applyLeave(userId, req.body || {});

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    return res.status(201).json({
      message: "Leave applied successfully",
      leave: result.leave,
    });
  } catch (error) {
    console.error("Apply leave error:", error);

    return res.status(500).json({
      message: "Failed to apply leave",
    });
  }
};

// Get My Leaves
const getMyLeaves = async (req, res) => {
  try {
    const userId = req.user._id;

    const leaves = await leaveService.getMyLeaves(userId);

    return res.status(200).json({
      message: "Leaves fetched successfully",
      leaves,
    });
  } catch (error) {
    console.error("Get leaves error:", error);

    return res.status(500).json({
      message: "Failed to fetch leaves",
    });
  }
};

const getTeamLeaves = async (req, res) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    const leaves = await leaveService.getTeamLeaves(userId, role);

    return res.status(200).json({
      message: "Leave requests fetched successfully",
      leaves,
    });
  } catch (error) {
    console.error("Get team leaves error:", error);

    return res.status(500).json({
      message: "Failed to load leave requests",
    });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const leaveId = req.params.id;

    const userId = req.user._id;

    const role = req.user.role;

    const result = await leaveService.updateLeaveStatus(
      leaveId,
      userId,
      role,
      req.body || {},
    );

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    return res.status(200).json({
      message: "Leave status updated successfully",
      leave: result.leave,
    });
  } catch (error) {
    console.error("Update leave status error:", error);

    return res.status(500).json({
      message: "Failed to update leave status",
    });
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getTeamLeaves,
  updateLeaveStatus,
};
