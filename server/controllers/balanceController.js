const balanceService = require("../services/balanceService");

const getBalances = async (req, res) => {
  try {
    const userId = req.user._id;

    const balances = await balanceService.getLeaveBalances(userId);

    return res.status(200).json({
      message: "Leave balances fetched successfully",
      balances,
    });
  } catch (error) {
    console.error("Leave balance error:", error);

    return res.status(500).json({
      message: "Failed to fetch leave balances",
    });
  }
};

module.exports = {
  getBalances,
};
