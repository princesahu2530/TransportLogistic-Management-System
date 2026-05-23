const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all drivers
// @route   GET /api/drivers
const getDrivers = async (req, res, next) => {
  try {
    const { availability, search, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;

    const query = {};
    if (availability) query.availability = availability;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { licenseNumber: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Driver.countDocuments(query);
    const drivers = await Driver.find(query)
      .populate('vehicleAssigned', 'vehicleNumber type brand')
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: drivers,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single driver
// @route   GET /api/drivers/:id
const getDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.params.id).populate('vehicleAssigned');
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Create driver
// @route   POST /api/drivers
const createDriver = async (req, res, next) => {
  try {
    const driver = await Driver.create(req.body);

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'created',
      entity: 'driver',
      entityId: driver._id,
      entityName: driver.name,
      description: `Driver ${driver.name} added to the system`,
    });

    res.status(201).json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
const updateDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('vehicleAssigned');

    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'updated',
      entity: 'driver',
      entityId: driver._id,
      entityName: driver.name,
      description: `Driver ${driver.name}'s profile updated`,
    });

    res.json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
const deleteDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

    if (driver.availability === 'on_trip') {
      return res.status(400).json({ success: false, message: 'Cannot delete driver currently on a trip' });
    }

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'deleted',
      entity: 'driver',
      entityId: driver._id,
      entityName: driver.name,
      description: `Driver ${driver.name} removed from system`,
    });

    await driver.deleteOne();
    res.json({ success: true, message: 'Driver deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign vehicle to driver
// @route   POST /api/drivers/:id/assign-vehicle
const assignVehicle = async (req, res, next) => {
  try {
    const { vehicleId } = req.body;
    const driver = await Driver.findById(req.params.id);
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

    // Unassign from old vehicle
    if (driver.vehicleAssigned) {
      await Vehicle.findByIdAndUpdate(driver.vehicleAssigned, { assignedDriver: null });
    }

    driver.vehicleAssigned = vehicleId;
    await driver.save();

    vehicle.assignedDriver = driver._id;
    await vehicle.save();

    await ActivityLog.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'assigned',
      entity: 'driver',
      entityId: driver._id,
      entityName: driver.name,
      description: `Vehicle ${vehicle.vehicleNumber} assigned to driver ${driver.name}`,
    });

    res.json({ success: true, data: driver, message: 'Vehicle assigned successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDrivers, getDriver, createDriver, updateDriver, deleteDriver, assignVehicle };
