const express = require('express');
const router = express.Router();
const { getShipments, getShipment, createShipment, updateShipment, updateShipmentStatus, assignShipment, deleteShipment } = require('../controllers/shipmentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getShipments).post(authorize('admin', 'transport_manager'), createShipment);
router.route('/:id').get(getShipment).put(authorize('admin', 'transport_manager'), updateShipment).delete(authorize('admin', 'transport_manager'), deleteShipment);
router.patch('/:id/status', updateShipmentStatus);
router.post('/:id/assign', authorize('admin', 'transport_manager'), assignShipment);

module.exports = router;
