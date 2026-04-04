const express = require('express');
const { getSummary } = require('../controllers/dashboardController');
const { authMiddleware, roleMiddleware, ROLES } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware(ROLES.ADMIN, ROLES.ANALYST));

router.get('/summary', getSummary);

module.exports = router;
