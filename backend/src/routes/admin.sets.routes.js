const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const requireAuth = require('../middleware/requireAuth');
const sets = require('../controllers/sets.controller');

const router = express.Router();
router.use(requireAuth);

router.get('/', asyncHandler(sets.listSets));
router.post('/', asyncHandler(sets.createSet));
router.get('/:id', asyncHandler(sets.getSet));
router.patch('/:id', asyncHandler(sets.updateSet));
router.delete('/:id', asyncHandler(sets.deleteSet));
router.post('/:id/publish', asyncHandler(sets.publishSet));

router.post('/:id/questions', asyncHandler(sets.createQuestion));
router.patch('/:id/questions/:qid', asyncHandler(sets.updateQuestion));
router.delete('/:id/questions/:qid', asyncHandler(sets.deleteQuestion));

router.post('/:id/questions/:qid/choices', asyncHandler(sets.createChoice));
router.patch('/:id/questions/:qid/choices/:cid', asyncHandler(sets.updateChoice));
router.delete('/:id/questions/:qid/choices/:cid', asyncHandler(sets.deleteChoice));

module.exports = router;
