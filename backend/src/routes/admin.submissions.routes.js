const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const requireAuth = require('../middleware/requireAuth');
const submissions = require('../controllers/submissions.controller');

const router = express.Router();
router.use(requireAuth);

router.get('/', asyncHandler(submissions.listSubmissions));
router.get('/:id', asyncHandler(submissions.getSubmission));

module.exports = router;
