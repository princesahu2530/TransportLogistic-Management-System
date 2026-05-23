const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    type: {
      type: String,
      enum: ['truck', 'van', 'motorcycle', 'pickup', 'container', 'tanker', 'refrigerated'],
      required: [true, 'Vehicle type is required'],
    },
    brand: { type: String, trim: true, default: '' },
    model: { type: String, trim: true, default: '' },
    year: { type: Number },
    capacity: {
      value: { type: Number, required: true },
      unit: { type: String, enum: ['kg', 'tons', 'liters'], default: 'tons' },
    },
    fuelType: {
      type: String,
      enum: ['diesel', 'petrol', 'electric', 'hybrid', 'cng'],
      default: 'diesel',
    },
    currentStatus: {
      type: String,
      enum: ['available', 'in_transit', 'maintenance', 'offline'],
      default: 'available',
    },
    assignedDriver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      default: null,
    },
    currentLocation: {
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.2090 },
      address: { type: String, default: 'New Delhi, India' },
      updatedAt: { type: Date, default: Date.now },
    },
    fuelLevel: { type: Number, min: 0, max: 100, default: 100 },
    odometer: { type: Number, default: 0 },
    lastMaintenance: { type: Date, default: null },
    nextMaintenanceDue: { type: Date, default: null },
    insuranceExpiry: { type: Date, default: null },
    registrationExpiry: { type: Date, default: null },
    color: { type: String, default: '#6B7280' },
    features: [String],
    usageHistory: [
      {
        shipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
        startDate: Date,
        endDate: Date,
        distanceCovered: Number,
        fuelConsumed: Number,
      },
    ],
    maintenanceAlerts: [
      {
        type: { type: String },
        message: String,
        dueDate: Date,
        resolved: { type: Boolean, default: false },
      },
    ],
    totalTrips: { type: Number, default: 0 },
    totalDistanceCovered: { type: Number, default: 0 },
    totalFuelConsumed: { type: Number, default: 0 },
  },
  { timestamps: true }
);

vehicleSchema.index({ currentStatus: 1 });
vehicleSchema.index({ vehicleNumber: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
