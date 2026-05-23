const express = require('express');
const router = express.Router();
const { getDrivers, getDriver, createDriver, updateDriver, deleteDriver, assignVehicle } = require('../controllers/driverController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getDrivers).post(authorize('admin', 'transport_manager'), createDriver);
router.route('/:id').get(getDriver).put(authorize('admin', 'transport_manager'), updateDriver).delete(authorize('admin'), deleteDriver);
router.post('/:id/assign-vehicle', authorize('admin', 'transport_manager'), assignVehicle);

module.exports = router;
