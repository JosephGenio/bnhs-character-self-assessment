const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const publicController = require('../controllers/public.controller');

const router = express.Router();

router.get('/sets/:id', asyncHandler(publicController.getPublishedSet));
router.post('/sets/:id/submissions', asyncHandler(publicController.submitAnswers));

module.exports = router;
