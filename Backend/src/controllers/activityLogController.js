const ActivityLog = require('../models/ActivityLog');

// @desc    Get activity logs
// @route   GET /api/activity-logs
const getActivityLogs = async (req, res, next) => {
  try {
    const { entity, action, search, page = 1, limit = 20 } = req.query;

    const query = {};
    if (entity) query.entity = entity;
    if (action) query.action = action;
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: 'i' } },
        { actorName: { $regex: search, $options: 'i' } },
        { entityName: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await ActivityLog.countDocuments(query);
    const logs = await ActivityLog.find(query)
      .populate('actor', 'name role profilePhoto')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: logs,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActivityLogs };
