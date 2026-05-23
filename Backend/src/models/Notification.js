const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'shipment_created',
        'shipment_updated',
        'shipment_delivered',
        'shipment_delayed',
        'shipment_cancelled',
        'driver_assigned',
        'vehicle_breakdown',
        'vehicle_maintenance',
        'system',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    relatedEntity: {
      type: { type: String },
      id: { type: mongoose.Schema.Types.ObjectId },
    },
    icon: { type: String, default: 'bell' },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, read: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
