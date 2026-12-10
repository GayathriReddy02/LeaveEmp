const Leave = require("../models/Leave");
const User = require("../models/User");
const LeaveType = require("../models/LeaveType");

const { isObjectIdOrHexString } = require("mongoose");

const millisecondsPerDay = 24 * 60 * 60 * 1000;

// Calculate remaining leave days

const calculateRemainingDays = async (
  employeeId,
  leaveType,
  year,
  excludeLeaveId = null,
) => {
  const yearStart = new Date(Date.UTC(year, 0, 1));

  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));

  const filter = {
    employeeId,

    leaveTypeId: leaveType._id,

    status: {
      $in: ["Pending", "Approved"],
    },

    startDate: {
      $lt: yearEnd,
    },

    endDate: {
      $gte: yearStart,
    },
  };

  // Exclude current leave during approval

  if (excludeLeaveId) {
    filter._id = {
      $ne: excludeLeaveId,
    };
  }

  const leaves = await Leave.find(filter);

  const usedDays = leaves.reduce((total, leave) => {
    const start = Math.max(leave.startDate.getTime(), yearStart.getTime());

    const end = Math.min(
      leave.endDate.getTime(),
      yearEnd.getTime() - millisecondsPerDay,
    );

    const days = Math.max(
      0,
      Math.floor((end - start) / millisecondsPerDay) + 1,
    );

    return total + days;
  }, 0);

  return Math.max(0, leaveType.annualAllowance - usedDays);
};

// Apply Leave

const applyLeave = async (userId, data) => {
  const { leaveTypeId, startDate, endDate, reason } = data;

  // Validate required fields

  if (!leaveTypeId || !startDate || !endDate) {
    return {
      error: "All fields are required",
      status: 400,
    };
  }

  if (typeof reason !== "string" || !reason.trim()) {
    return {
      error: "Leave reason is required",
      status: 400,
    };
  }

  // Validate leave type ID

  if (!isObjectIdOrHexString(leaveTypeId)) {
    return {
      error: "Invalid leave type ID",
      status: 400,
    };
  }

  // Fetch employee details

  const employee = await User.findById(userId);

  if (!employee || !employee.isActive) {
    return {
      error: "User not found or inactive",
      status: 403,
    };
  }

  if (!["Employee", "Manager"].includes(employee.role)) {
    return {
      error: "You are not allowed to apply for leave",
      status: 403,
    };
  }

  // Fetch leave type

  const leaveType = await LeaveType.findOne({
    _id: leaveTypeId,
    isActive: true,
  });

  if (!leaveType) {
    return {
      error: "Leave type not found or inactive",
      status: 400,
    };
  }

  // Validate date format

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  if (
    typeof startDate !== "string" ||
    typeof endDate !== "string" ||
    !dateRegex.test(startDate) ||
    !dateRegex.test(endDate)
  ) {
    return {
      error: "Invalid date format",
      status: 400,
    };
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  // Validate dates

  if (
    isNaN(start.getTime()) ||
    isNaN(end.getTime()) ||
    start.toISOString().slice(0, 10) !== startDate ||
    end.toISOString().slice(0, 10) !== endDate
  ) {
    return {
      error: "Invalid leave dates",
      status: 400,
    };
  }

  // Validate date range

  if (end < start) {
    return {
      error: "End date cannot be before start date",
      status: 400,
    };
  }

  // NEW: Restrict leave requests to the same calendar year

  if (start.getUTCFullYear() !== end.getUTCFullYear()) {
    return {
      error: "Leave requests must be within the same calendar year",
      status: 400,
    };
  }

  // Calculate total calendar days

  const totalDays = Math.round((end - start) / millisecondsPerDay) + 1;

  // NEW: Calculate available leave balance

  const availableDays = await calculateRemainingDays(
    userId,
    leaveType,
    start.getUTCFullYear(),
  );

  // NEW: Check exhausted leave balance

  if (availableDays <= 0) {
    return {
      error: `You have no available days remaining for ${leaveType.name}`,
      status: 400,
    };
  }

  // NEW: Prevent exceeding leave balance

  if (totalDays > availableDays) {
    return {
      error: `Insufficient leave balance. You requested ${totalDays} day(s), but only ${availableDays} day(s) are available for ${leaveType.name}.`,
      status: 400,
    };
  }

  // Check overlapping leave requests

  const existingLeave = await Leave.findOne({
    employeeId: userId,

    status: {
      $in: ["Pending", "Approved"],
    },

    startDate: {
      $lte: end,
    },

    endDate: {
      $gte: start,
    },
  });

  if (existingLeave) {
    return {
      error: "You already have a leave request for these dates",
      status: 409,
    };
  }

  // Create leave request

  const leave = await Leave.create({
    employeeId: userId,
    leaveTypeId,
    startDate: start,
    endDate: end,
    totalDays,
    reason: reason.trim(),
    managerId: employee.managerId || null,
    status: "Pending",
  });

  return { leave };
};

// Get logged-in user's leaves

const getMyLeaves = async (userId) => {
  const leaves = await Leave.find({
    employeeId: userId,
  })
    .populate("leaveTypeId", "name annualAllowance")
    .populate("managerId", "name email")
    .sort({ createdAt: -1 });

  return leaves;
};

// Get Manager or Admin leave requests

const getTeamLeaves = async (userId, role) => {
  const filter = role === "Admin" ? { managerId: null } : { managerId: userId };

  const leaves = await Leave.find(filter)
    .populate("employeeId", "name email role")
    .populate("leaveTypeId", "name annualAllowance")
    .populate("managerId", "name email")
    .sort({ createdAt: -1 });

  return leaves;
};

// Approve, Reject or Cancel leave

const updateLeaveStatus = async (leaveId, userId, role, data) => {
  const { status } = data;

  // Validate leave ID

  if (!isObjectIdOrHexString(leaveId)) {
    return {
      error: "Invalid leave ID",
      status: 400,
    };
  }

  // Validate leave status

  if (!["Approved", "Rejected", "Cancelled"].includes(status)) {
    return {
      error: "Invalid leave status",
      status: 400,
    };
  }

  // Fetch leave request

  const leave = await Leave.findById(leaveId);

  if (!leave) {
    return {
      error: "Leave request not found",
      status: 404,
    };
  }

  if (leave.status !== "Pending") {
    return {
      error: "Only pending leaves can be updated",
      status: 400,
    };
  }

  // Cancellation

  if (status === "Cancelled") {
    if (
      !["Employee", "Manager"].includes(role) ||
      !leave.employeeId.equals(userId)
    ) {
      return {
        error: "You can only cancel your own leave",
        status: 403,
      };
    }
  } else {
    // Prevent self-approval

    if (leave.employeeId.equals(userId)) {
      return {
        error: "You cannot approve or reject your own leave",
        status: 403,
      };
    }

    // Admin approval

    if (role === "Admin") {
      if (leave.managerId) {
        return {
          error: "This leave must be processed by the assigned manager",
          status: 403,
        };
      }
    }

    // Manager approval
    else if (role === "Manager") {
      if (!leave.managerId || !leave.managerId.equals(userId)) {
        return {
          error: "You cannot update this leave request",
          status: 403,
        };
      }
    }

    // Employee cannot approve or reject
    else {
      return {
        error: "Access denied",
        status: 403,
      };
    }
  }

  // NEW: Validate leave balance before approval

  if (status === "Approved") {
    const leaveType = await LeaveType.findById(leave.leaveTypeId);

    if (!leaveType || !leaveType.isActive) {
      return {
        error: "Leave type is unavailable or inactive",
        status: 400,
      };
    }

    // Prevent approval of older cross-year requests

    if (leave.startDate.getUTCFullYear() !== leave.endDate.getUTCFullYear()) {
      return {
        error: "Leave requests must be within the same calendar year",
        status: 400,
      };
    }

    // Exclude current pending request from calculation

    const availableDays = await calculateRemainingDays(
      leave.employeeId,
      leaveType,
      leave.startDate.getUTCFullYear(),
      leave._id,
    );

    // Validate available days before approving

    if (leave.totalDays > availableDays) {
      return {
        error: `Cannot approve leave. Requested ${leave.totalDays} day(s), but only ${availableDays} day(s) are available for ${leaveType.name}.`,
        status: 400,
      };
    }
  }

  // Verify ownership and pending status during update

  const filter = {
    _id: leaveId,
    status: "Pending",
  };

  if (status === "Cancelled") {
    filter.employeeId = userId;
  } else if (role === "Admin") {
    filter.managerId = null;
  } else {
    filter.managerId = userId;
  }

  // Update leave status

  const updatedLeave = await Leave.findOneAndUpdate(
    filter,
    {
      $set: { status },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate("employeeId", "name email role")
    .populate("leaveTypeId", "name annualAllowance")
    .populate("managerId", "name email");

  if (!updatedLeave) {
    return {
      error: "Leave request has already been updated",
      status: 409,
    };
  }

  return {
    leave: updatedLeave,
  };
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getTeamLeaves,
  updateLeaveStatus,
};
