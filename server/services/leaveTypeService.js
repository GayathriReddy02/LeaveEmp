const LeaveType = require("../models/LeaveType");
const mongoose = require("mongoose");

const createLeaveType = async (data) => {
  const { name, description, annualAllowance } = data;

  const existingLeaveType = await LeaveType.findOne({
    name: name.trim(),
  });

  if (existingLeaveType) {
    return {
      error: "Leave type already exists",
      status: 409,
    };
  }

  const leaveType = await LeaveType.create({
    name: name.trim(),
    description,
    annualAllowance,
    isActive: true,
  });

  return { leaveType };
};

const getLeaveTypes = async (role) => {
  const filter = role === "Admin" ? {} : { isActive: true };

  const leaveTypes = await LeaveType.find(filter).sort({ name: 1 });

  return leaveTypes;
};

const updateLeaveType = async (id, data) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return {
      error: "Invalid leave type ID",
      status: 400,
    };
  }

  const leaveType = await LeaveType.findById(id);

  if (!leaveType) {
    return {
      error: "Leave type not found",
      status: 404,
    };
  }

  const { name, description, annualAllowance, isActive } = data;

  if (name !== undefined) {
    const existingLeaveType = await LeaveType.findOne({
      name: name.trim(),
      _id: { $ne: id },
    });

    if (existingLeaveType) {
      return {
        error: "Leave type already exists",
        status: 409,
      };
    }

    leaveType.name = name.trim();
  }

  if (description !== undefined) {
    leaveType.description = description;
  }

  if (annualAllowance !== undefined) {
    leaveType.annualAllowance = annualAllowance;
  }

  if (isActive !== undefined) {
    leaveType.isActive = isActive;
  }

  await leaveType.save();

  return { leaveType };
};

module.exports = {
  createLeaveType,
  getLeaveTypes,
  updateLeaveType,
};
