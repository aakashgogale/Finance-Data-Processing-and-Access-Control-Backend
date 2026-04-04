const mongoose = require('mongoose');
const ApiError = require('../utils/apiError');
const User = require('../models/user');
const { ROLES } = require('../utils/constants');

async function getUsers({ page = 1, limit = 20, search } = {}) {
  const query = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    query.$or = [{ name: regex }, { email: regex }];
  }
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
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

async function updateUser(id, payload) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid user id');
  }
  const updates = {};
  if (payload.role) {
    if (!Object.values(ROLES).includes(payload.role)) {
      throw new ApiError(400, 'Invalid role');
    }
    updates.role = payload.role;
  }
  if (typeof payload.isActive === 'boolean') {
    updates.isActive = payload.isActive;
  }
  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Nothing to update');
  }
  const updated = await User.findByIdAndUpdate(id, updates, { new: true });
  if (!updated) {
    throw new ApiError(404, 'User not found');
  }
  return updated;
}

module.exports = { getUsers, updateUser };
