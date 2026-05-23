const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    name: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    photo: { type: String, default: null },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
    },
    licenseType: {
      type: String,
      enum: ['LMV', 'HMV', 'HGMV', 'PSV'],
      default: 'HMV',
    },
    licenseExpiry: { type: Date },
    dateOfBirth: { type: Date },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    vehicleAssigned: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
    availability: {
      type: String,
      enum: ['available', 'on_trip', 'off_duty', 'on_leave'],
      default: 'available',
    },
    performanceScore: { type: Number, min: 0, max: 100, default: 80 },
    rating: { type: Number, min: 0, max: 5, default: 4.0 },
    totalDeliveries: { type: Number, default: 0 },
    successfulDeliveries: { type: Number, default: 0 },
    cancelledDeliveries: { type: Number, default: 0 },
    totalDistanceCovered: { type: Number, default: 0 },
    experienceYears: { type: Number, default: 0 },
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    bankDetails: {
      accountNumber: String,
      bankName: String,
      ifscCode: String,
    },
    joiningDate: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    deliveryHistory: [
      {
        shipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
        date: Date,
        status: String,
        distance: Number,
        rating: Number,
      },
    ],
  },
  { timestamps: true }
);

driverSchema.index({ availability: 1 });
driverSchema.index({ licenseNumber: 1 });

module.exports = mongoose.model('Driver', driverSchema);
