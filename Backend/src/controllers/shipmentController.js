const Shipment = require('../models/Shipment');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

// @desc    Get all shipments
// @route   GET /api/shipments
const getShipments = async (req, res, next) => {
  try {
    const { status, priority, search, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc', startDate, endDate } = req.query;

    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    if (search) {
      query.$or = [
        { trackingId: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { 'source.city': { $regex: search, $options: 'i' } },
        { 'destination.city': { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
      ];
    }

    // Drivers only see their own shipments
    if (req.user.role === 'driver') {
      const driverProfile = await Driver.findOne({ user: req.user._id });
      if (driverProfile) query.assignedDriver = driverProfile._id;
    }

    const total = await Shipment.countDocuments(query);
    const shipments = await Shipment.find(query)
      .populate('assignedVehicle', 'vehicleNumber type brand')
      .populate('assignedDriver', 'name phone')
      .populate('createdBy', 'name role')
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: shipments,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single shipment
// @route   GET /api/shipments/:id
const getShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findById(req.params.id)
      .populate('assignedVehicle')
      .populate('assignedDriver')
      .populate('createdBy', 'name email role')
      .populate('statusHistory.updatedBy', 'name');

    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    res.json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

// @desc    Create shipment
// @route   POST /api/shipments
const createShipment = async (req, res, next) => {
  try {
    const shipmentData = { ...req.body, createdBy: req.user._id };
    const shipment = await Shipment.create(shipmentData);

    // Add initial status history
    shipment.statusHistory.push({
      status: 'pending',
      updatedBy: req.user._id,
      note: 'Shipment created',
    });
    await shipment.save();

    // Notify all admins/managers
    const managers = await User.find({ role: { $in: ['admin', 'transport_manager'] } });
    await Notification.insertMany(
      managers.map((m) => ({
        recipient: m._id,
        type: 'shipment_created',
        title: 'New Shipment Created',
        message: `Shipment ${shipment.trackingId} has been created from ${shipment.source.city} to ${shipment.destination.city}`,
        relatedEntity: { type: 'shipment', id: shipment._id },
        priority: shipment.priority === 'urgent' ? 'high' : 'medium',
      }))
    );

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'created',
      entity: 'shipment',
      entityId: shipment._id,
      entityName: shipment.trackingId,
      description: `Shipment ${shipment.trackingId} created: ${shipment.source.city} → ${shipment.destination.city}`,
    });

    // Emit socket event (accessed via req.app)
    const io = req.app.get('io');
    if (io) {
      io.emit('shipment:created', { shipment: await shipment.populate('createdBy', 'name') });
      io.emit('notification:new', { type: 'shipment_created', trackingId: shipment.trackingId });
    }

    res.status(201).json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update shipment
// @route   PUT /api/shipments/:id
const updateShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignedVehicle', 'vehicleNumber type')
      .populate('assignedDriver', 'name phone');

    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'updated',
      entity: 'shipment',
      entityId: shipment._id,
      entityName: shipment.trackingId,
      description: `Shipment ${shipment.trackingId} details updated`,
    });

    res.json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update shipment status
// @route   PATCH /api/shipments/:id/status
const updateShipmentStatus = async (req, res, next) => {
  try {
    const { status, note, workflowStage } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

    const oldStatus = shipment.status;
    shipment.status = status;
    if (workflowStage) shipment.workflowStage = workflowStage;

    // Auto-set actual delivery
    if (status === 'delivered') {
      shipment.actualDelivery = new Date();
    }

    // Check if delayed
    if (status === 'delayed') {
      shipment.isDelayed = true;
      shipment.delayReason = note || 'No reason specified';
    }

    // Update driver/vehicle availability
    if (status === 'delivered' || status === 'cancelled') {
      if (shipment.assignedDriver) {
        await Driver.findByIdAndUpdate(shipment.assignedDriver, { availability: 'available' });
      }
      if (shipment.assignedVehicle) {
        await Vehicle.findByIdAndUpdate(shipment.assignedVehicle, { currentStatus: 'available' });
      }
    }

    shipment.statusHistory.push({
      status,
      updatedBy: req.user._id,
      note: note || `Status updated to ${status}`,
    });

    await shipment.save();

    // Notifications
    const managers = await User.find({ role: { $in: ['admin', 'transport_manager'] } });
    const notifType = status === 'delivered' ? 'shipment_delivered' : status === 'delayed' ? 'shipment_delayed' : 'shipment_updated';
    await Notification.insertMany(
      managers.map((m) => ({
        recipient: m._id,
        type: notifType,
        title: `Shipment ${status === 'delivered' ? 'Delivered' : status === 'delayed' ? 'Delayed' : 'Updated'}`,
        message: `Shipment ${shipment.trackingId} status changed from ${oldStatus} to ${status}`,
        relatedEntity: { type: 'shipment', id: shipment._id },
        priority: status === 'delayed' ? 'high' : 'medium',
      }))
    );

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'status_changed',
      entity: 'shipment',
      entityId: shipment._id,
      entityName: shipment.trackingId,
      description: `Shipment ${shipment.trackingId} status changed from ${oldStatus} to ${status}`,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('shipment:status', { shipmentId: shipment._id, status, trackingId: shipment.trackingId });
      io.emit('notification:new', { type: notifType, trackingId: shipment.trackingId, status });
    }

    const updatedShipment = await Shipment.findById(req.params.id)
      .populate('assignedVehicle', 'vehicleNumber type')
      .populate('assignedDriver', 'name phone')
      .populate('statusHistory.updatedBy', 'name');

    res.json({ success: true, data: updatedShipment });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign vehicle and driver to shipment
// @route   POST /api/shipments/:id/assign
const assignShipment = async (req, res, next) => {
  try {
    const { vehicleId, driverId } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

    if (vehicleId) {
      shipment.assignedVehicle = vehicleId;
      await Vehicle.findByIdAndUpdate(vehicleId, { currentStatus: 'in_transit' });
    }
    if (driverId) {
      shipment.assignedDriver = driverId;
      await Driver.findByIdAndUpdate(driverId, { availability: 'on_trip' });
    }
    shipment.status = 'assigned';
    shipment.workflowStage = 'assigned';
    shipment.statusHistory.push({
      status: 'assigned',
      updatedBy: req.user._id,
      note: `Vehicle and driver assigned`,
    });

    await shipment.save();

    const driver = driverId ? await Driver.findById(driverId) : null;
    const vehicle = vehicleId ? await Vehicle.findById(vehicleId) : null;

    // Notify driver
    if (driver && driver.user) {
      await Notification.create({
        recipient: driver.user,
        type: 'driver_assigned',
        title: 'New Shipment Assigned',
        message: `You have been assigned to shipment ${shipment.trackingId}`,
        relatedEntity: { type: 'shipment', id: shipment._id },
      });
    }

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'assigned',
      entity: 'shipment',
      entityId: shipment._id,
      entityName: shipment.trackingId,
      description: `Shipment ${shipment.trackingId} assigned to driver ${driver?.name || 'N/A'} and vehicle ${vehicle?.vehicleNumber || 'N/A'}`,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('notification:new', { type: 'driver_assigned', trackingId: shipment.trackingId });
    }

    const updated = await Shipment.findById(req.params.id)
      .populate('assignedVehicle', 'vehicleNumber type brand')
      .populate('assignedDriver', 'name phone');

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete shipment
// @route   DELETE /api/shipments/:id
const deleteShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

    if (shipment.status === 'in_transit') {
      return res.status(400).json({ success: false, message: 'Cannot delete a shipment currently in transit' });
    }

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'deleted',
      entity: 'shipment',
      entityId: shipment._id,
      entityName: shipment.trackingId,
      description: `Shipment ${shipment.trackingId} deleted`,
    });

    await shipment.deleteOne();
    res.json({ success: true, message: 'Shipment deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getShipments, getShipment, createShipment, updateShipment, updateShipmentStatus, assignShipment, deleteShipment };
