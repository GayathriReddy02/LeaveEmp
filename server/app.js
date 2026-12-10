const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const leaveTypeRoutes = require("./routes/leaveTypeRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const balanceRoutes = require("./routes/balanceRoutes");
const auditRoutes = require("./routes/auditRoutes");

const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:4200",
  }),
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/leave-types", leaveTypeRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/balances", balanceRoutes);
app.use("/api/audit-logs", auditRoutes);

app.get("/", (req, res) => {
  res.send("LeaveDesk Backend is running");
});

module.exports = app;
