require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Shipment = require('../models/Shipment');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB Connected for seeding');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([
    User.deleteMany(),
    Vehicle.deleteMany(),
    Driver.deleteMany(),
    Shipment.deleteMany(),
    Notification.deleteMany(),
    ActivityLog.deleteMany(),
  ]);
  console.log('🗑️  Cleared existing data');

  // Create Users
  const adminUser = await User.create({
    name: 'Rajesh Kumar',
    email: 'admin@logisticspro.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '+91-9876543210',
    company: 'LogisticsPro Manufacturing',
    department: 'Administration',
  });

  const managerUser = await User.create({
    name: 'Priya Sharma',
    email: 'manager@logisticspro.com',
    password: 'Manager@123',
    role: 'transport_manager',
    phone: '+91-9876543211',
    company: 'LogisticsPro Manufacturing',
    department: 'Transport',
  });

  const driverUser = await User.create({
    name: 'Amit Singh',
    email: 'driver@logisticspro.com',
    password: 'Driver@123',
    role: 'driver',
    phone: '+91-9876543212',
    company: 'LogisticsPro Manufacturing',
    department: 'Operations',
  });

  console.log('👥 Users created');

  // Create Vehicles
  const vehicleData = [
    { vehicleNumber: 'DL-01-AB-1234', type: 'truck', brand: 'Tata', model: 'LPT 1613', year: 2022, capacity: { value: 15, unit: 'tons' }, fuelType: 'diesel', currentStatus: 'in_transit', color: '#3b82f6', currentLocation: { lat: 28.7041, lng: 77.1025, address: 'North Delhi' }, fuelLevel: 65, odometer: 45230, totalTrips: 87, totalDistanceCovered: 42300 },
    { vehicleNumber: 'MH-02-CD-5678', type: 'van', brand: 'Force', model: 'Traveller', year: 2021, capacity: { value: 3, unit: 'tons' }, fuelType: 'diesel', currentStatus: 'available', color: '#10b981', currentLocation: { lat: 19.0760, lng: 72.8777, address: 'Mumbai' }, fuelLevel: 90, odometer: 23100, totalTrips: 145, totalDistanceCovered: 28900 },
    { vehicleNumber: 'KA-03-EF-9012', type: 'container', brand: 'Ashok Leyland', model: 'U3518', year: 2023, capacity: { value: 25, unit: 'tons' }, fuelType: 'diesel', currentStatus: 'in_transit', color: '#8b5cf6', currentLocation: { lat: 12.9716, lng: 77.5946, address: 'Bangalore' }, fuelLevel: 48, odometer: 18500, totalTrips: 34, totalDistanceCovered: 21500 },
    { vehicleNumber: 'TN-04-GH-3456', type: 'pickup', brand: 'Mahindra', model: 'Bolero Pik-Up', year: 2020, capacity: { value: 1.5, unit: 'tons' }, fuelType: 'diesel', currentStatus: 'maintenance', color: '#f59e0b', currentLocation: { lat: 13.0827, lng: 80.2707, address: 'Chennai' }, fuelLevel: 30, odometer: 67800, totalTrips: 234, totalDistanceCovered: 89200 },
    { vehicleNumber: 'GJ-05-IJ-7890', type: 'tanker', brand: 'VECV', model: 'Pro 6038', year: 2022, capacity: { value: 20, unit: 'liters' }, fuelType: 'diesel', currentStatus: 'available', color: '#ef4444', currentLocation: { lat: 23.0225, lng: 72.5714, address: 'Ahmedabad' }, fuelLevel: 80, odometer: 31200, totalTrips: 56, totalDistanceCovered: 34700 },
    { vehicleNumber: 'RJ-06-KL-2345', type: 'truck', brand: 'Eicher', model: 'Pro 2095', year: 2021, capacity: { value: 9, unit: 'tons' }, fuelType: 'diesel', currentStatus: 'available', color: '#06b6d4', currentLocation: { lat: 26.9124, lng: 75.7873, address: 'Jaipur' }, fuelLevel: 72, odometer: 28600, totalTrips: 102, totalDistanceCovered: 52100 },
    { vehicleNumber: 'UP-07-MN-6789', type: 'refrigerated', brand: 'Tata', model: 'Ultra 1518', year: 2023, capacity: { value: 12, unit: 'tons' }, fuelType: 'diesel', currentStatus: 'in_transit', color: '#84cc16', currentLocation: { lat: 26.8467, lng: 80.9462, address: 'Lucknow' }, fuelLevel: 55, odometer: 12300, totalTrips: 22, totalDistanceCovered: 11800 },
    { vehicleNumber: 'WB-08-OP-1234', type: 'van', brand: 'Maruti', model: 'Eeco Cargo', year: 2022, capacity: { value: 0.75, unit: 'tons' }, fuelType: 'cng', currentStatus: 'offline', color: '#f97316', currentLocation: { lat: 22.5726, lng: 88.3639, address: 'Kolkata' }, fuelLevel: 15, odometer: 41200, totalTrips: 312, totalDistanceCovered: 67800 },
  ];

  const vehicles = await Vehicle.insertMany(vehicleData);
  console.log(`🚛 ${vehicles.length} Vehicles created`);

  // Create Drivers
  const driverData = [
    { name: 'Suresh Patel', phone: '+91-9811223344', email: 'suresh.p@logisticspro.com', licenseNumber: 'DL-0120110034567', licenseType: 'HMV', licenseExpiry: new Date('2027-06-30'), availability: 'on_trip', vehicleAssigned: vehicles[0]._id, performanceScore: 92, rating: 4.7, totalDeliveries: 287, successfulDeliveries: 278, totalDistanceCovered: 42300, experienceYears: 8, joiningDate: new Date('2018-03-15'), address: { city: 'New Delhi', state: 'Delhi' } },
    { name: 'Ramesh Gupta', phone: '+91-9822334455', email: 'ramesh.g@logisticspro.com', licenseNumber: 'MH-0220120056789', licenseType: 'HMV', licenseExpiry: new Date('2026-12-31'), availability: 'available', vehicleAssigned: vehicles[1]._id, performanceScore: 85, rating: 4.3, totalDeliveries: 412, successfulDeliveries: 398, totalDistanceCovered: 28900, experienceYears: 11, joiningDate: new Date('2015-07-20'), address: { city: 'Mumbai', state: 'Maharashtra' } },
    { name: 'Krishnan Nair', phone: '+91-9833445566', email: 'krishnan.n@logisticspro.com', licenseNumber: 'KA-0320130078901', licenseType: 'HGMV', licenseExpiry: new Date('2028-03-31'), availability: 'on_trip', vehicleAssigned: vehicles[2]._id, performanceScore: 95, rating: 4.9, totalDeliveries: 156, successfulDeliveries: 153, totalDistanceCovered: 21500, experienceYears: 5, joiningDate: new Date('2021-01-10'), address: { city: 'Bangalore', state: 'Karnataka' } },
    { name: 'Murugan Selvam', phone: '+91-9844556677', email: 'murugan.s@logisticspro.com', licenseNumber: 'TN-0420100090123', licenseType: 'HMV', licenseExpiry: new Date('2025-09-30'), availability: 'off_duty', performanceScore: 78, rating: 4.0, totalDeliveries: 534, successfulDeliveries: 498, totalDistanceCovered: 89200, experienceYears: 14, joiningDate: new Date('2012-05-25'), address: { city: 'Chennai', state: 'Tamil Nadu' } },
    { name: 'Jignesh Shah', phone: '+91-9855667788', email: 'jignesh.s@logisticspro.com', licenseNumber: 'GJ-0520150012345', licenseType: 'HMV', licenseExpiry: new Date('2027-04-30'), availability: 'available', vehicleAssigned: vehicles[4]._id, performanceScore: 88, rating: 4.5, totalDeliveries: 198, successfulDeliveries: 190, totalDistanceCovered: 34700, experienceYears: 7, joiningDate: new Date('2019-08-12'), address: { city: 'Ahmedabad', state: 'Gujarat' } },
    { name: 'Vikram Singh Rathore', phone: '+91-9866778899', email: 'vikram.r@logisticspro.com', licenseNumber: 'RJ-0620180023456', licenseType: 'HMV', licenseExpiry: new Date('2026-08-31'), availability: 'available', vehicleAssigned: vehicles[5]._id, performanceScore: 82, rating: 4.2, totalDeliveries: 245, successfulDeliveries: 234, totalDistanceCovered: 52100, experienceYears: 6, joiningDate: new Date('2020-02-28'), address: { city: 'Jaipur', state: 'Rajasthan' } },
    { name: 'Amit Singh', phone: '+91-9876543212', email: 'driver@logisticspro.com', licenseNumber: 'UP-0720160034567', licenseType: 'HMV', licenseExpiry: new Date('2028-11-30'), availability: 'on_trip', vehicleAssigned: vehicles[6]._id, performanceScore: 90, rating: 4.6, totalDeliveries: 89, successfulDeliveries: 87, totalDistanceCovered: 11800, experienceYears: 4, joiningDate: new Date('2022-06-01'), address: { city: 'Lucknow', state: 'Uttar Pradesh' }, user: driverUser._id },
  ];

  const drivers = await Driver.insertMany(driverData);
  console.log(`👤 ${drivers.length} Drivers created`);

  // Update vehicle assignments
  await Vehicle.findByIdAndUpdate(vehicles[0]._id, { assignedDriver: drivers[0]._id });
  await Vehicle.findByIdAndUpdate(vehicles[1]._id, { assignedDriver: drivers[1]._id });
  await Vehicle.findByIdAndUpdate(vehicles[2]._id, { assignedDriver: drivers[2]._id });
  await Vehicle.findByIdAndUpdate(vehicles[4]._id, { assignedDriver: drivers[4]._id });
  await Vehicle.findByIdAndUpdate(vehicles[5]._id, { assignedDriver: drivers[5]._id });
  await Vehicle.findByIdAndUpdate(vehicles[6]._id, { assignedDriver: drivers[6]._id });

  // Create Shipments
  const pastDate = (daysAgo) => new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  const futureDate = (daysAhead) => new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);

  const shipmentData = [
    {
      trackingId: 'TRK-ALPHA01',
      title: 'Auto Components Batch #1234',
      description: 'Engine parts and transmission assemblies for Delhi plant',
      cargo: { type: 'Auto Components', weight: 12, unit: 'tons', quantity: 240 },
      source: { address: 'Manesar Industrial Area, Sector 3', city: 'Gurugram', state: 'Haryana', lat: 28.3674, lng: 76.9986 },
      destination: { address: 'Okhla Industrial Estate, Phase 1', city: 'New Delhi', state: 'Delhi', lat: 28.5355, lng: 77.2753 },
      distance: 45,
      priority: 'high',
      status: 'in_transit',
      workflowStage: 'in_transit',
      assignedVehicle: vehicles[0]._id,
      assignedDriver: drivers[0]._id,
      createdBy: adminUser._id,
      scheduledPickup: pastDate(2),
      estimatedDelivery: futureDate(1),
      customerName: 'Delhi Auto Hub Pvt Ltd',
      customerPhone: '+91-11-23456789',
      cost: 25000,
      statusHistory: [
        { status: 'pending', updatedBy: adminUser._id, note: 'Shipment created', timestamp: pastDate(3) },
        { status: 'assigned', updatedBy: managerUser._id, note: 'Driver and vehicle assigned', timestamp: pastDate(2) },
        { status: 'packed', updatedBy: managerUser._id, note: 'Cargo packed and verified', timestamp: pastDate(2) },
        { status: 'in_transit', updatedBy: adminUser._id, note: 'Departed from Gurugram facility', timestamp: pastDate(1) },
      ],
    },
    {
      trackingId: 'TRK-BETA002',
      title: 'Chemical Raw Materials - Batch R789',
      description: 'Industrial chemicals for production line 4',
      cargo: { type: 'Industrial Chemicals', weight: 8, unit: 'tons', quantity: 120, hazardous: true },
      source: { address: 'JNPT Container Terminal', city: 'Mumbai', state: 'Maharashtra', lat: 18.9490, lng: 72.9400 },
      destination: { address: 'Pune Industrial Park', city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
      distance: 152,
      priority: 'urgent',
      status: 'delivered',
      workflowStage: 'delivered',
      assignedVehicle: vehicles[1]._id,
      assignedDriver: drivers[1]._id,
      createdBy: managerUser._id,
      scheduledPickup: pastDate(7),
      estimatedDelivery: pastDate(5),
      actualDelivery: pastDate(5),
      customerName: 'Pune Chemicals Corporation',
      customerPhone: '+91-20-34567890',
      cost: 45000,
    },
    {
      trackingId: 'TRK-GAMMA03',
      title: 'Electronics Assembly - Order #E5678',
      description: 'PCBs and electronic components for assembly plant',
      cargo: { type: 'Electronics', weight: 3, unit: 'tons', quantity: 500 },
      source: { address: 'Electronic City Phase 2', city: 'Bangalore', state: 'Karnataka', lat: 12.8399, lng: 77.6770 },
      destination: { address: 'HITEC City', city: 'Hyderabad', state: 'Telangana', lat: 17.4435, lng: 78.3772 },
      distance: 570,
      priority: 'high',
      status: 'in_transit',
      workflowStage: 'in_transit',
      assignedVehicle: vehicles[2]._id,
      assignedDriver: drivers[2]._id,
      createdBy: adminUser._id,
      scheduledPickup: pastDate(1),
      estimatedDelivery: futureDate(2),
      customerName: 'Hyderabad Tech Systems',
      cost: 38000,
    },
    {
      trackingId: 'TRK-DELTA04',
      title: 'Textile Export Consignment #T9012',
      description: 'Ready-made garments for export via Chennai port',
      cargo: { type: 'Textiles', weight: 5, unit: 'tons', quantity: 1200 },
      source: { address: 'Tiruppur Textile Park', city: 'Tiruppur', state: 'Tamil Nadu', lat: 11.1085, lng: 77.3411 },
      destination: { address: 'Chennai Port Trust', city: 'Chennai', state: 'Tamil Nadu', lat: 13.0960, lng: 80.2980 },
      distance: 210,
      priority: 'medium',
      status: 'delayed',
      isDelayed: true,
      delayReason: 'Road construction on NH-544',
      workflowStage: 'in_transit',
      createdBy: managerUser._id,
      scheduledPickup: pastDate(3),
      estimatedDelivery: pastDate(1),
      customerName: 'Chennai Export House',
      cost: 28000,
    },
    {
      trackingId: 'TRK-EPSILON5',
      title: 'Steel Coils - Production Lot #S456',
      description: 'Hot-rolled steel coils for manufacturing',
      cargo: { type: 'Steel', weight: 22, unit: 'tons', quantity: 8 },
      source: { address: 'Bhilai Steel Plant', city: 'Bhilai', state: 'Chhattisgarh', lat: 21.2114, lng: 81.4285 },
      destination: { address: 'Raipur Industrial Zone', city: 'Raipur', state: 'Chhattisgarh', lat: 21.2514, lng: 81.6296 },
      distance: 38,
      priority: 'medium',
      status: 'pending',
      workflowStage: 'order_created',
      createdBy: adminUser._id,
      scheduledPickup: futureDate(2),
      estimatedDelivery: futureDate(3),
      customerName: 'Raipur Steel Fabricators',
      cost: 18000,
    },
    {
      trackingId: 'TRK-ZETA006',
      title: 'Pharma Cold Chain - Lot #P789',
      description: 'Temperature-sensitive pharmaceuticals requiring cold chain',
      cargo: { type: 'Pharmaceuticals', weight: 2, unit: 'tons', quantity: 50000, perishable: true },
      source: { address: 'Baddi Pharma SEZ', city: 'Baddi', state: 'Himachal Pradesh', lat: 30.9437, lng: 76.7921 },
      destination: { address: 'SGPGI Medical Center', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8637, lng: 80.9896 },
      distance: 480,
      priority: 'urgent',
      status: 'in_transit',
      workflowStage: 'out_for_delivery',
      assignedVehicle: vehicles[6]._id,
      assignedDriver: drivers[6]._id,
      createdBy: adminUser._id,
      scheduledPickup: pastDate(1),
      estimatedDelivery: futureDate(0),
      customerName: 'Lucknow Medical Supplies',
      cost: 75000,
    },
    {
      trackingId: 'TRK-ETA0007',
      title: 'FMCG Goods - Distribution Run #F123',
      description: 'Consumer goods for retail distribution across Rajasthan',
      cargo: { type: 'FMCG', weight: 7, unit: 'tons', quantity: 3500 },
      source: { address: 'Bhiwadi Industrial Area', city: 'Bhiwadi', state: 'Rajasthan', lat: 28.2047, lng: 76.8617 },
      destination: { address: 'Sindhi Camp Distribution Hub', city: 'Jaipur', state: 'Rajasthan', lat: 26.9060, lng: 75.7873 },
      distance: 185,
      priority: 'low',
      status: 'assigned',
      workflowStage: 'packed',
      assignedVehicle: vehicles[5]._id,
      assignedDriver: drivers[5]._id,
      createdBy: managerUser._id,
      scheduledPickup: futureDate(1),
      estimatedDelivery: futureDate(2),
      customerName: 'Jaipur Retail Distributors',
      cost: 22000,
    },
    {
      trackingId: 'TRK-THETA08',
      title: 'Cement Bulk - Site Supply #C890',
      description: 'Portland cement for construction site',
      cargo: { type: 'Construction Material', weight: 20, unit: 'tons', quantity: 400 },
      source: { address: 'ACC Cement Plant', city: 'Chittorgarh', state: 'Rajasthan', lat: 24.8887, lng: 74.6269 },
      destination: { address: 'Malviya Nagar Construction Site', city: 'Jaipur', state: 'Rajasthan', lat: 26.8606, lng: 75.8069 },
      distance: 220,
      priority: 'medium',
      status: 'delivered',
      workflowStage: 'delivered',
      createdBy: adminUser._id,
      scheduledPickup: pastDate(5),
      estimatedDelivery: pastDate(4),
      actualDelivery: pastDate(4),
      customerName: 'Jaipur Construction Co.',
      cost: 35000,
    },
  ];

  const shipments = await Shipment.insertMany(shipmentData);
  console.log(`📦 ${shipments.length} Shipments created`);

  // Create Notifications for admin
  await Notification.insertMany([
    { recipient: adminUser._id, type: 'shipment_created', title: 'New Shipment Created', message: 'Shipment TRK-ALPHA01 has been created from Gurugram to New Delhi', read: false, priority: 'high' },
    { recipient: adminUser._id, type: 'shipment_delayed', title: 'Delivery Delayed', message: 'Shipment TRK-DELTA04 is delayed due to road construction on NH-544', read: false, priority: 'high' },
    { recipient: adminUser._id, type: 'driver_assigned', title: 'Driver Assigned', message: 'Suresh Patel assigned to Shipment TRK-ALPHA01', read: true, priority: 'medium' },
    { recipient: adminUser._id, type: 'shipment_delivered', title: 'Delivery Completed', message: 'Shipment TRK-BETA002 successfully delivered to Pune', read: false, priority: 'medium' },
    { recipient: adminUser._id, type: 'vehicle_maintenance', title: 'Maintenance Alert', message: 'Vehicle TN-04-GH-3456 is currently under maintenance', read: true, priority: 'medium' },
    { recipient: managerUser._id, type: 'shipment_created', title: 'New Shipment Created', message: 'Shipment TRK-EPSILON5 created and awaiting assignment', read: false, priority: 'medium' },
    { recipient: driverUser._id, type: 'driver_assigned', title: 'New Assignment', message: 'You have been assigned to Shipment TRK-ZETA006', read: false, priority: 'high' },
  ]);
  console.log('🔔 Notifications created');

  // Create Activity Logs
  await ActivityLog.insertMany([
    { actor: adminUser._id, actorName: 'Rajesh Kumar', actorRole: 'admin', action: 'created', entity: 'shipment', entityName: 'TRK-ALPHA01', description: 'Shipment TRK-ALPHA01 created: Gurugram → New Delhi', createdAt: pastDate(3) },
    { actor: managerUser._id, actorName: 'Priya Sharma', actorRole: 'transport_manager', action: 'assigned', entity: 'shipment', entityName: 'TRK-ALPHA01', description: 'Vehicle DL-01-AB-1234 and driver Suresh Patel assigned to TRK-ALPHA01', createdAt: pastDate(2) },
    { actor: adminUser._id, actorName: 'Rajesh Kumar', actorRole: 'admin', action: 'created', entity: 'vehicle', entityName: 'KA-03-EF-9012', description: 'Vehicle KA-03-EF-9012 (container) added to fleet', createdAt: pastDate(10) },
    { actor: managerUser._id, actorName: 'Priya Sharma', actorRole: 'transport_manager', action: 'status_changed', entity: 'shipment', entityName: 'TRK-DELTA04', description: 'Shipment TRK-DELTA04 marked as delayed - Road construction on NH-544', createdAt: pastDate(1) },
    { actor: adminUser._id, actorName: 'Rajesh Kumar', actorRole: 'admin', action: 'created', entity: 'driver', entityName: 'Krishnan Nair', description: 'Driver Krishnan Nair added to the system', createdAt: pastDate(15) },
    { actor: managerUser._id, actorName: 'Priya Sharma', actorRole: 'transport_manager', action: 'status_changed', entity: 'shipment', entityName: 'TRK-BETA002', description: 'Shipment TRK-BETA002 delivered successfully', createdAt: pastDate(5) },
    { actor: adminUser._id, actorName: 'Rajesh Kumar', actorRole: 'admin', action: 'login', entity: 'user', entityName: 'Rajesh Kumar', description: 'Admin logged in', createdAt: pastDate(0) },
  ]);
  console.log('📋 Activity logs created');

  console.log('\n✅ Database seeded successfully!\n');
  console.log('🔑 Login Credentials:');
  console.log('   Admin:   admin@logisticspro.com   / Admin@123');
  console.log('   Manager: manager@logisticspro.com / Manager@123');
  console.log('   Driver:  driver@logisticspro.com  / Driver@123\n');

  process.exit(0);
};

seedData().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
