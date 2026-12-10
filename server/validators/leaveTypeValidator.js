const validateLeaveType = (data, isUpdate = false) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Invalid request body";
  }

  const { name, description, annualAllowance, isActive } = data;

  if (!isUpdate || name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      return "Leave type name is required";
    }
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      return "Invalid description";
    }
  }

  if (!isUpdate || annualAllowance !== undefined) {
    if (!Number.isInteger(annualAllowance) || annualAllowance < 0) {
      return "Annual allowance must be a non-negative integer";
    }
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    return "isActive must be a boolean";
  }

  return null;
};

module.exports = { validateLeaveType };
