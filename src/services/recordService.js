const mongoose = require('mongoose');
const ApiError = require('../utils/apiError');
const Record = require('../models/record');
const { ROLES } = require('../utils/constants');

function buildRecordFilter(params = {}, user) {
  const filter = { isDeleted: false };
  if (params.type) {
    if (!['income', 'expense'].includes(params.type)) {
      throw new ApiError(400, 'Invalid type filter');
    }
    filter.type = params.type;
  }
  if (params.category) {
    filter.category = new RegExp(params.category, 'i');
  }
  if (params.dateFrom || params.dateTo) {
    filter.date = {};
    if (params.dateFrom) filter.date.$gte = new Date(params.dateFrom);
    if (params.dateTo) filter.date.$lte = new Date(params.dateTo);
  }
  if (params.search) {
    const regex = new RegExp(params.search, 'i');
    filter.$or = [{ note: regex }, { category: regex }];
  }
  if (user.role === ROLES.VIEWER) {
    filter.userId = user.id;
  }
  return filter;
}

async function createRecord(payload) {
  const { userId, amount, type, category, date, note } = payload;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid userId');
  }
  if (!['income', 'expense'].includes(type)) {
    throw new ApiError(400, 'Type must be income or expense');
  }
  if (amount < 0) {
    throw new ApiError(400, 'Amount must be positive');
  }
  const record = await Record.create({ userId, amount, type, category, date, note });
  return record;
}

async function getRecords(params, user) {
  const { page = 1, limit = 20 } = params;
  const filter = buildRecordFilter(params, user);
  const skip = (Number(page) - 1) * Number(limit);

  // Analysts and admins can optionally filter by userId
  if (params.userId && [ROLES.ADMIN, ROLES.ANALYST].includes(user.role)) {
    if (!mongoose.Types.ObjectId.isValid(params.userId)) {
      throw new ApiError(400, 'Invalid userId');
    }
    filter.userId = params.userId;
  }

  const query = Record.find(filter).populate('userId', 'name email role');

  const [items, total] = await Promise.all([
    query.sort({ date: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
    Record.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit) || 1),
    },
  };
}

async function updateRecord(id, payload) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid record id');
  }
  const allowed = ['amount', 'type', 'category', 'date', 'note'];
  const updates = {};
  allowed.forEach((field) => {
    if (payload[field] !== undefined) updates[field] = payload[field];
  });
  if (updates.type && !['income', 'expense'].includes(updates.type)) {
    throw new ApiError(400, 'Type must be income or expense');
  }
  if (updates.amount !== undefined && updates.amount < 0) {
    throw new ApiError(400, 'Amount must be positive');
  }
  const record = await Record.findOneAndUpdate({ _id: id, isDeleted: false }, updates, { new: true });
  if (!record) {
    throw new ApiError(404, 'Record not found');
  }
  return record;
}

async function softDeleteRecord(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid record id');
  }
  const record = await Record.findOneAndUpdate({ _id: id, isDeleted: false }, { isDeleted: true }, { new: true });
  if (!record) {
    throw new ApiError(404, 'Record not found');
  }
  return record;
}

module.exports = { createRecord, getRecords, updateRecord, softDeleteRecord };
