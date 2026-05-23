const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, default: '' },
    location: { lat: Number, lng: Number, address: String },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      unique: true,
      default: () => `TRK-${uuidv4().substring(0, 8).toUpperCase()}`,
    },
    title: {
      type: String,
      required: [true, 'Shipment title is required'],
      trim: true,
    },
    description: { type: String, default: '' },
    cargo: {
      type: { type: String, default: 'General Goods' },
      weight: { type: Number, default: 0 },
      unit: { type: String, enum: ['kg', 'tons'], default: 'tons' },
      quantity: { type: Number, default: 1 },
      hazardous: { type: Boolean, default: false },
      perishable: { type: Boolean, default: false },
    },
    source: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String },
      lat: { type: Number },
      lng: { type: Number },
    },
    destination: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String },
      lat: { type: Number },
      lng: { type: Number },
    },
    distance: { type: Number, default: 0 },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: [
        'pending',
        'assigned',
        'packed',
        'ready_for_dispatch',
        'in_transit',
        'reached_warehouse',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'delayed',
      ],
      default: 'pending',
    },
    workflowStage: {
      type: String,
      enum: [
        'order_created',
        'assigned',
        'packed',
        'ready_for_dispatch',
        'in_transit',
        'reached_warehouse',
        'out_for_delivery',
        'delivered',
      ],
      default: 'order_created',
    },
    statusHistory: [statusHistorySchema],
    assignedVehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
    assignedDriver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledPickup: { type: Date },
    estimatedDelivery: { type: Date },
    actualDelivery: { type: Date },
    deliveryAttempts: { type: Number, default: 0 },
    deliveryNotes: { type: String, default: '' },
    customerName: { type: String, default: '' },
    customerPhone: { type: String, default: '' },
    invoiceNumber: { type: String, default: '' },
    cost: { type: Number, default: 0 },
    isPaid: { type: Boolean, default: false },
    currentLocation: {
      lat: Number,
      lng: Number,
      address: String,
    },
    isDelayed: { type: Boolean, default: false },
    delayReason: { type: String, default: '' },
  },
  { timestamps: true }
);

shipmentSchema.index({ status: 1 });
shipmentSchema.index({ trackingId: 1 });
shipmentSchema.index({ assignedDriver: 1 });
shipmentSchema.index({ assignedVehicle: 1 });
shipmentSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Shipment', shipmentSchema);
