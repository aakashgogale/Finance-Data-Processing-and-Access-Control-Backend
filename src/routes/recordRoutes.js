const express = require('express');
const {
  createRecordController,
  getRecordsController,
  updateRecordController,
  deleteRecordController,
} = require('../controllers/recordController');
const { authMiddleware, roleMiddleware, ROLES } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getRecordsController);
router.post('/', roleMiddleware(ROLES.ADMIN), createRecordController);
router.patch('/:id', roleMiddleware(ROLES.ADMIN), updateRecordController);
router.delete('/:id', roleMiddleware(ROLES.ADMIN), deleteRecordController);

module.exports = router;
