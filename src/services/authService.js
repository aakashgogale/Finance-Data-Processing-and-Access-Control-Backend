const ApiError = require('../utils/apiError');
const User = require('../models/user');
const generateToken = require('../utils/generateToken');
const { ROLES } = require('../utils/constants');

async function registerUser(payload) {
  const { name, email, password, role } = payload;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'User already exists with this email');
  }
  if (role && !Object.values(ROLES).includes(role)) {
    throw new ApiError(400, 'Invalid role');
  }
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: role || ROLES.VIEWER,
  });
  const token = generateToken({ id: user.id, role: user.role });
  return { user: user.toJSON(), token };
}

async function loginUser(payload) {
  const { email, password } = payload;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }
  if (!user.isActive) {
    throw new ApiError(401, 'User is inactive');
  }
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }
  const token = generateToken({ id: user.id, role: user.role });
  const userData = user.toJSON();
  return { user: userData, token };
}

module.exports = { registerUser, loginUser };
