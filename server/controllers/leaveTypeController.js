const leaveTypeService = require("../services/leaveTypeService");

const { validateLeaveType } = require("../validators/leaveTypeValidator");

const createLeaveType = async (req, res) => {
  try {
    const validationError = validateLeaveType(req.body);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const result = await leaveTypeService.createLeaveType(req.body);

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    return res.status(201).json({
      message: "Leave type created successfully",
      leaveType: result.leaveType,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Leave type already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to create leave type",
    });
  }
};

const getLeaveTypes = async (req, res) => {
  try {
    const leaveTypes = await leaveTypeService.getLeaveTypes(req.user.role);

    return res.status(200).json({
      message: "Leave types fetched successfully",
      leaveTypes,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch leave types",
    });
  }
};

const updateLeaveType = async (req, res) => {
  try {
    const validationError = validateLeaveType(req.body, true);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const allowedFields = [
      "name",
      "description",
      "annualAllowance",
      "isActive",
    ];

    const fields = Object.keys(req.body);

    if (
      fields.length === 0 ||
      fields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        message: "Invalid update fields",
      });
    }

    const result = await leaveTypeService.updateLeaveType(
      req.params.id,
      req.body,
    );

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    return res.status(200).json({
      message: "Leave type updated successfully",
      leaveType: result.leaveType,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Leave type already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to update leave type",
    });
  }
};

module.exports = {
  createLeaveType,
  getLeaveTypes,
  updateLeaveType,
};
