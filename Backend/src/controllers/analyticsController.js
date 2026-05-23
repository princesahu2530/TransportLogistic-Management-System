const Shipment = require('../models/Shipment');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalVehicles,
      availableVehicles,
      inTransitVehicles,
      maintenanceVehicles,
      totalDrivers,
      availableDrivers,
      totalShipments,
      activeDeliveries,
      delayedDeliveries,
      deliveredThisMonth,
      deliveredLastMonth,
      pendingShipments,
      cancelledShipments,
    ] = await Promise.all([
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ currentStatus: 'available' }),
      Vehicle.countDocuments({ currentStatus: 'in_transit' }),
      Vehicle.countDocuments({ currentStatus: 'maintenance' }),
      Driver.countDocuments({ isActive: true }),
      Driver.countDocuments({ availability: 'available' }),
      Shipment.countDocuments(),
      Shipment.countDocuments({ status: { $in: ['in_transit', 'out_for_delivery', 'assigned', 'packed', 'ready_for_dispatch'] } }),
      Shipment.countDocuments({ status: 'delayed', isDelayed: true }),
      Shipment.countDocuments({ status: 'delivered', actualDelivery: { $gte: startOfMonth } }),
      Shipment.countDocuments({ status: 'delivered', actualDelivery: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
      Shipment.countDocuments({ status: 'pending' }),
      Shipment.countDocuments({ status: 'cancelled' }),
    ]);

    // Monthly delivery trends (last 6 months)
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const delivered = await Shipment.countDocuments({
        status: 'delivered',
        actualDelivery: { $gte: start, $lte: end },
      });
      const created = await Shipment.countDocuments({
        createdAt: { $gte: start, $lte: end },
      });
      const delayed = await Shipment.countDocuments({
        isDelayed: true,
        createdAt: { $gte: start, $lte: end },
      });
      monthlyTrend.push({
        month: start.toLocaleString('default', { month: 'short' }),
        delivered,
        created,
        delayed,
      });
    }

    // Status distribution
    const statusDistribution = await Shipment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Vehicle utilization
    const vehicleUtilization = [
      { name: 'Available', value: availableVehicles, color: '#10b981' },
      { name: 'In Transit', value: inTransitVehicles, color: '#3b82f6' },
      { name: 'Maintenance', value: maintenanceVehicles, color: '#f59e0b' },
      { name: 'Offline', value: totalVehicles - availableVehicles - inTransitVehicles - maintenanceVehicles, color: '#6b7280' },
    ].filter((v) => v.value > 0);

    // Top drivers by deliveries
    const topDrivers = await Driver.find({ isActive: true })
      .sort({ totalDeliveries: -1 })
      .limit(5)
      .select('name totalDeliveries successfulDeliveries performanceScore rating');

    // Recent shipments
    const recentShipments = await Shipment.find()
      .populate('assignedDriver', 'name')
      .populate('assignedVehicle', 'vehicleNumber')
      .sort({ createdAt: -1 })
      .limit(8)
      .select('trackingId title status priority source destination createdAt');

    // Activity logs
    const recentActivity = await ActivityLog.find()
      .populate('actor', 'name role')
      .sort({ createdAt: -1 })
      .limit(10);

    const deliveryGrowth = deliveredLastMonth > 0
      ? (((deliveredThisMonth - deliveredLastMonth) / deliveredLastMonth) * 100).toFixed(1)
      : 0;

    res.json({
      success: true,
      data: {
        stats: {
          totalVehicles,
          availableVehicles,
          inTransitVehicles,
          maintenanceVehicles,
          totalDrivers,
          availableDrivers,
          totalShipments,
          activeDeliveries,
          delayedDeliveries,
          deliveredThisMonth,
          deliveredLastMonth,
          pendingShipments,
          cancelledShipments,
          deliveryGrowth,
        },
        monthlyTrend,
        statusDistribution,
        vehicleUtilization,
        topDrivers,
        recentShipments,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports data
// @route   GET /api/analytics/reports
const getReports = async (req, res, next) => {
  try {
    const { startDate, endDate, type = 'all' } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const shipmentQuery = Object.keys(dateFilter).length ? { createdAt: dateFilter } : {};

    const [
      deliveryPerformance,
      driverStats,
      vehicleStats,
    ] = await Promise.all([
      Shipment.aggregate([
        { $match: shipmentQuery },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgDistance: { $avg: '$distance' },
          },
        },
      ]),
      Driver.find({ isActive: true })
        .select('name totalDeliveries successfulDeliveries cancelledDeliveries performanceScore rating totalDistanceCovered')
        .sort({ totalDeliveries: -1 })
        .limit(20),
      Vehicle.find()
        .select('vehicleNumber type totalTrips totalDistanceCovered totalFuelConsumed currentStatus fuelLevel')
        .sort({ totalTrips: -1 })
        .limit(20),
    ]);

    const allShipments = await Shipment.find(shipmentQuery)
      .populate('assignedDriver', 'name')
      .populate('assignedVehicle', 'vehicleNumber')
      .select('trackingId title status priority source destination distance cost createdAt actualDelivery estimatedDelivery isDelayed')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        deliveryPerformance,
        driverStats,
        vehicleStats,
        shipments: allShipments,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getReports };
