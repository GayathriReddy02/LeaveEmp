const { isObjectIdOrHexString } = require("mongoose");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegister = (data) => {
  const { email, password, confirmPassword } = data;

  if (typeof email !== "string" || !email.trim()) {
    return "Email is required";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return "Invalid email address";
  }

  if (typeof password !== "string" || password.length < 8) {
    return "Password must contain at least 8 characters";
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password is too long";
  }

  if (password !== confirmPassword) {
    return "Passwords do not match";
  }

  return null;
};

const validateLogin = (data) => {
  const { email, password } = data || {};

  if (typeof email !== "string" || !emailRegex.test(email.trim())) {
    return "Invalid email";
  }

  if (typeof password !== "string" || !password) {
    return "Password is required";
  }

  return null;
};

const validateUpdateUser = (data) => {
  const { name, email, role, managerId, isActive } = data || {};

  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return "Invalid name";
  }

  if (
    email !== undefined &&
    (typeof email !== "string" || !emailRegex.test(email.trim()))
  ) {
    return "Invalid email";
  }

  if (role !== undefined && !["Employee", "Manager"].includes(role)) {
    return "Invalid role";
  }

  if (
    managerId !== undefined &&
    managerId !== null &&
    !isObjectIdOrHexString(managerId)
  ) {
    return "Invalid manager ID";
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    return "Invalid isActive value";
  }

  return null;
};

const validateCreateUser = (data) => {
  const { name, email, role } = data;

  if (typeof name !== "string" || !name.trim()) {
    return "Name is required";
  }

  if (typeof email !== "string" || !email.trim()) {
    return "Email is required";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return "Invalid email address";
  }

  if (!["Employee", "Manager"].includes(role)) {
    return "Invalid role";
  }

  return null;
};

module.exports = {
  validateRegister,
  validateLogin,
  validateUpdateUser,
  validateCreateUser,
};
