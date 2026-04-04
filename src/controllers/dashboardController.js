const asyncHandler = require('../utils/asyncHandler');
const { getDashboardSummary } = require('../services/dashboardService');

const getSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.query, req.user);
  res.json({ success: true, data: summary });
});

module.exports = { getSummary };
