const asyncHandler = require('../utils/asyncHandler');
const { getUsers, updateUser } = require('../services/userService');

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await getUsers({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
  });
  res.json({ success: true, data: users });
});

const updateUserController = asyncHandler(async (req, res) => {
  const updated = await updateUser(req.params.id, req.body);
  res.json({ success: true, data: updated });
});

module.exports = { getAllUsers, updateUserController };
