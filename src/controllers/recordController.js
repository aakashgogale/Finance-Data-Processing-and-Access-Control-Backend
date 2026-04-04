const asyncHandler = require('../utils/asyncHandler');
const {
  createRecord,
  getRecords,
  updateRecord,
  softDeleteRecord,
} = require('../services/recordService');

const createRecordController = asyncHandler(async (req, res) => {
  const record = await createRecord(req.body);
  res.status(201).json({ success: true, data: record });
});

const getRecordsController = asyncHandler(async (req, res) => {
  const records = await getRecords(req.query, req.user);
  res.json({ success: true, data: records });
});

const updateRecordController = asyncHandler(async (req, res) => {
  const record = await updateRecord(req.params.id, req.body);
  res.json({ success: true, data: record });
});

const deleteRecordController = asyncHandler(async (req, res) => {
  const record = await softDeleteRecord(req.params.id);
  res.json({ success: true, data: record, message: 'Record deleted (soft)' });
});

module.exports = {
  createRecordController,
  getRecordsController,
  updateRecordController,
  deleteRecordController,
};
