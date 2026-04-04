const express = require('express');
const { getAllUsers, updateUserController } = require('../controllers/userController');
const { authMiddleware, roleMiddleware, ROLES } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware(ROLES.ADMIN));

router.get('/', getAllUsers);
router.patch('/:id', updateUserController);

module.exports = router;
