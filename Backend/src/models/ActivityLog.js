const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorName: { type: String, required: true },
    actorRole: { type: String },
    action: {
      type: String,
      required: true,
      enum: [
        'created',
        'updated',
        'deleted',
        'assigned',
        'unassigned',
        'status_changed',
        'login',
        'logout',
        'exported',
        'noted',
      ],
    },
    entity: {
      type: String,
      required: true,
      enum: ['shipment', 'vehicle', 'driver', 'user', 'system'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    entityName: { type: String },
    description: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String },
  },
  { timestamps: true }
);

activityLogSchema.index({ actor: 1 });
activityLogSchema.index({ entity: 1, entityId: 1 });
activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
