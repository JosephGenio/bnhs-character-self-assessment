const express = require('express');

const authRoutes = require('./auth.routes');
const adminSetsRoutes = require('./admin.sets.routes');
const adminSubmissionsRoutes = require('./admin.submissions.routes');
const publicRoutes = require('./public.routes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.use('/auth', authRoutes);
router.use('/admin/sets', adminSetsRoutes);
router.use('/admin/submissions', adminSubmissionsRoutes);
router.use('/public', publicRoutes);

module.exports = router;
