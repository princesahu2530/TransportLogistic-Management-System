const express = require('express');
const router = express.Router();
const { getDashboardStats, getReports } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/reports', authorize('admin', 'transport_manager'), getReports);

module.exports = router;
