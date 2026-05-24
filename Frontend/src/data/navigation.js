export const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'shipments', label: 'Shipments', icon: 'box' },
  { id: 'fleet', label: 'Fleet', icon: 'truck' },
  { id: 'drivers', label: 'Drivers', icon: 'user' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
  { id: 'notifications', label: 'Alerts', icon: 'bell' },
  { id: 'activity', label: 'Activity', icon: 'clock' },
  { id: 'profile', label: 'Profile', icon: 'settings' },
]

export const shipmentStatuses = [
  'pending',
  'assigned',
  'packed',
  'ready_for_dispatch',
  'in_transit',
  'reached_warehouse',
  'out_for_delivery',
  'delivered',
  'delayed',
  'cancelled',
]

export const workflowStages = [
  'order_created',
  'assigned',
  'packed',
  'ready_for_dispatch',
  'in_transit',
  'reached_warehouse',
  'out_for_delivery',
  'delivered',
]

export const vehicleTypes = ['truck', 'van', 'motorcycle', 'pickup', 'container', 'tanker', 'refrigerated']
export const vehicleStatuses = ['available', 'in_transit', 'maintenance', 'offline']
export const driverStatuses = ['available', 'on_trip', 'off_duty', 'on_leave']
export const priorities = ['low', 'medium', 'high', 'urgent']
