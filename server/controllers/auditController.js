const AuditLog = require("../models/AuditLog");

const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);

    return res.status(200).json({
      message: "Audit logs fetched successfully",
      logs,
    });
  } catch (error) {
    console.error("Fetch audit logs error:", error);

    return res.status(500).json({
      message: "Failed to fetch audit logs",
    });
  }
};

module.exports = { getAuditLogs };
