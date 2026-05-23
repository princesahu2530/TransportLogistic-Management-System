const express = require('express');
const router = express.Router();
const { getVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle, updateVehicleStatus } = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getVehicles).post(authorize('admin', 'transport_manager'), createVehicle);
router.route('/:id').get(getVehicle).put(authorize('admin', 'transport_manager'), updateVehicle).delete(authorize('admin'), deleteVehicle);
router.patch('/:id/status', authorize('admin', 'transport_manager'), updateVehicleStatus);

module.exports = router;
