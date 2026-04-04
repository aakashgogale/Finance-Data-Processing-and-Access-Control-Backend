const mongoose = require('mongoose');
const Record = require('../models/record');
const ApiError = require('../utils/apiError');
const { ROLES } = require('../utils/constants');

async function getDashboardSummary(params, user) {
  const match = { isDeleted: false };

  if (params.type) {
    if (!['income', 'expense'].includes(params.type)) {
      throw new ApiError(400, 'Invalid type filter');
    }
    match.type = params.type;
  }
  if (params.category) {
    match.category = new RegExp(params.category, 'i');
  }
  if (params.dateFrom || params.dateTo) {
    match.date = {};
    if (params.dateFrom) match.date.$gte = new Date(params.dateFrom);
    if (params.dateTo) match.date.$lte = new Date(params.dateTo);
  }

  if (user.role === ROLES.VIEWER) {
    match.userId = new mongoose.Types.ObjectId(user.id);
  } else if (params.userId && [ROLES.ADMIN, ROLES.ANALYST].includes(user.role)) {
    if (!mongoose.Types.ObjectId.isValid(params.userId)) {
      throw new ApiError(400, 'Invalid userId');
    }
    match.userId = new mongoose.Types.ObjectId(params.userId);
  }

  const [result] = await Record.aggregate([
    { $match: match },
    {
      $facet: {
        totals: [
          { $group: { _id: '$type', total: { $sum: '$amount' } } },
        ],
        categoryTotals: [
          { $group: { _id: { category: '$category', type: '$type' }, total: { $sum: '$amount' } } },
          { $sort: { total: -1 } },
        ],
        recentTransactions: [
          { $sort: { date: -1, createdAt: -1 } },
          { $limit: 10 },
        ],
        monthlyTrends: [
          {
            $group: {
              _id: { year: { $year: '$date' }, month: { $month: '$date' } },
              income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
              expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ],
      },
    },
  ]);

  const incomeTotal = result?.totals?.find((t) => t._id === 'income')?.total || 0;
  const expenseTotal = result?.totals?.find((t) => t._id === 'expense')?.total || 0;

  return {
    totals: {
      income: incomeTotal,
      expense: expenseTotal,
      netBalance: incomeTotal - expenseTotal,
    },
    categoryTotals: (result?.categoryTotals || []).map((item) => ({
      category: item._id.category,
      type: item._id.type,
      total: item.total,
    })),
    recentTransactions: result?.recentTransactions || [],
    monthlyTrends: (result?.monthlyTrends || []).map((item) => ({
      year: item._id.year,
      month: item._id.month,
      income: item.income,
      expense: item.expense,
      net: item.income - item.expense,
    })),
  };
}

module.exports = { getDashboardSummary };
