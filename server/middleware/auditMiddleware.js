const AuditLog = require("../models/AuditLog");

const auditMiddleware = (action, moduleName) => {
  return (req, res, next) => {
    const originalJson = res.json.bind(res);

    res.json = (body) => {
      const statusCode = res.statusCode;

      if (statusCode >= 200 && statusCode < 300 && req.user) {
        const user = req.user;

        const targetId =
          req.params.id ||
          body?.user?._id ||
          body?.leave?._id ||
          body?.leaveType?._id ||
          null;

        const actionName = typeof action === "function" ? action(req) : action;

        res.once("finish", () => {
          AuditLog.create({
            performedBy: user._id,
            performedByName: user.name || user.email,
            role: user.role,
            action: actionName,
            module: moduleName,
            targetId: targetId ? String(targetId) : null,
            statusCode,
          }).catch((error) => {
            console.error("Audit log error:", error);
          });
        });
      }

      return originalJson(body);
    };

    next();
  };
};

module.exports = auditMiddleware;
