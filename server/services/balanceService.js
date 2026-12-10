const Leave = require("../models/Leave");
const LeaveType = require("../models/LeaveType");

const millisecondsPerDay = 24 * 60 * 60 * 1000;

const getLeaveBalances = async (userId, year = new Date().getUTCFullYear()) => {
  const yearStart = new Date(Date.UTC(year, 0, 1));

  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));

  // Get all active leave types

  const leaveTypes = await LeaveType.find({
    isActive: true,
  });

  // Get approved and pending leaves

  const leaves = await Leave.find({
    employeeId: userId,

    status: {
      $in: ["Approved", "Pending"],
    },

    startDate: {
      $lt: yearEnd,
    },

    endDate: {
      $gte: yearStart,
    },
  });

  // Calculate balance for each leave type

  const balances = leaveTypes.map((leaveType) => {
    const matchingLeaves = leaves.filter((leave) =>
      leave.leaveTypeId.equals(leaveType._id),
    );

    let usedDays = 0;

    let pendingDays = 0;

    matchingLeaves.forEach((leave) => {
      const start = Math.max(leave.startDate.getTime(), yearStart.getTime());

      const end = Math.min(
        leave.endDate.getTime(),
        yearEnd.getTime() - millisecondsPerDay,
      );

      const days = Math.max(
        0,
        Math.floor((end - start) / millisecondsPerDay) + 1,
      );

      if (leave.status === "Approved") {
        usedDays += days;
      }

      if (leave.status === "Pending") {
        pendingDays += days;
      }
    });

    const allocatedDays = leaveType.annualAllowance;

    // Remaining after approved leaves

    const availableDays = allocatedDays - usedDays;

    // Remaining for new leave applications

    const applicableDays = Math.max(0, allocatedDays - usedDays - pendingDays);

    return {
      _id: leaveType._id,

      employeeId: userId,

      leaveTypeId: {
        _id: leaveType._id,
        name: leaveType.name,
      },

      year,

      allocatedDays,

      usedDays,

      pendingDays,

      availableDays,

      applicableDays,
    };
  });

  return balances;
};

module.exports = {
  getLeaveBalances,
};
