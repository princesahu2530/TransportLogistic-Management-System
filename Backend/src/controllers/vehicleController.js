const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all vehicles
// @route   GET /api/vehicles
const getVehicles = async (req, res, next) => {
  try {
    const { status, type, search, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;

    const query = {};
    if (status) query.currentStatus = status;
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { vehicleNumber: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Vehicle.countDocuments(query);
    const vehicles = await Vehicle.find(query)
      .populate('assignedDriver', 'name phone availability')
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: vehicles,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vehicle
// @route   GET /api/vehicles/:id
const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('assignedDriver');
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// @desc    Create vehicle
// @route   POST /api/vehicles
const createVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.create(req.body);

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'created',
      entity: 'vehicle',
      entityId: vehicle._id,
      entityName: vehicle.vehicleNumber,
      description: `Vehicle ${vehicle.vehicleNumber} (${vehicle.type}) added to fleet`,
    });

    res.status(201).json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('assignedDriver');

    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'updated',
      entity: 'vehicle',
      entityId: vehicle._id,
      entityName: vehicle.vehicleNumber,
      description: `Vehicle ${vehicle.vehicleNumber} details updated`,
    });

    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

    if (vehicle.currentStatus === 'in_transit') {
      return res.status(400).json({ success: false, message: 'Cannot delete vehicle currently in transit' });
    }

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'deleted',
      entity: 'vehicle',
      entityId: vehicle._id,
      entityName: vehicle.vehicleNumber,
      description: `Vehicle ${vehicle.vehicleNumber} removed from fleet`,
    });

    await vehicle.deleteOne();
    res.json({ success: true, message: 'Vehicle deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle status
// @route   PATCH /api/vehicles/:id/status
const updateVehicleStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { currentStatus: status },
      { new: true }
    ).populate('assignedDriver');

    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'status_changed',
      entity: 'vehicle',
      entityId: vehicle._id,
      entityName: vehicle.vehicleNumber,
      description: `Vehicle ${vehicle.vehicleNumber} status changed to ${status}`,
    });

    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

module.exports = { getVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle, updateVehicleStatus };
