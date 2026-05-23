const Vehicle = require('../models/Vehicle');

// Simulated active vehicle states
const vehicleStates = new Map();

// Indian city coordinates for simulation
const cityCoords = [
  { city: 'New Delhi', lat: 28.6139, lng: 77.2090 },
  { city: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { city: 'Bangalore', lat: 12.9716, lng: 77.5946 },
  { city: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { city: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
  { city: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { city: 'Pune', lat: 18.5204, lng: 73.8567 },
  { city: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
  { city: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  { city: 'Lucknow', lat: 26.8467, lng: 80.9462 },
];

const getRandomCoordVariation = () => (Math.random() - 0.5) * 0.05;
const getRandomSpeed = () => Math.floor(Math.random() * 60) + 30;

const initVehicleState = (vehicleId, currentLat, currentLng) => {
  if (!vehicleStates.has(vehicleId)) {
    const target = cityCoords[Math.floor(Math.random() * cityCoords.length)];
    vehicleStates.set(vehicleId, {
      lat: currentLat || 28.6139,
      lng: currentLng || 77.2090,
      targetLat: target.lat,
      targetLng: target.lng,
      targetCity: target.city,
      speed: getRandomSpeed(),
      heading: Math.random() * 360,
      fuel: Math.floor(Math.random() * 40) + 60,
    });
  }
  return vehicleStates.get(vehicleId);
};

const moveTowardsTarget = (state) => {
  const step = 0.008 + Math.random() * 0.004;
  const latDiff = state.targetLat - state.lat;
  const lngDiff = state.targetLng - state.lng;
  const dist = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);

  if (dist < 0.05) {
    // Reached target — pick new target
    const newTarget = cityCoords[Math.floor(Math.random() * cityCoords.length)];
    state.targetLat = newTarget.lat;
    state.targetLng = newTarget.lng;
    state.targetCity = newTarget.city;
  } else {
    state.lat += (latDiff / dist) * step + getRandomCoordVariation() * 0.1;
    state.lng += (lngDiff / dist) * step + getRandomCoordVariation() * 0.1;
  }

  state.speed = Math.max(20, Math.min(120, state.speed + (Math.random() - 0.5) * 10));
  state.fuel = Math.max(10, state.fuel - 0.02);

  return state;
};

const initTrackingSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on('join:room', (room) => {
      socket.join(room);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });

  // Simulate vehicle movement every 3 seconds
  setInterval(async () => {
    try {
      const vehicles = await Vehicle.find({ currentStatus: 'in_transit' }).select('_id currentLocation fuelLevel');

      const locationUpdates = vehicles.map((vehicle) => {
        const state = initVehicleState(
          vehicle._id.toString(),
          vehicle.currentLocation?.lat,
          vehicle.currentLocation?.lng
        );

        moveTowardsTarget(state);

        // Update DB occasionally (every ~30 sec)
        if (Math.random() < 0.1) {
          Vehicle.findByIdAndUpdate(vehicle._id, {
            'currentLocation.lat': state.lat,
            'currentLocation.lng': state.lng,
            'currentLocation.updatedAt': new Date(),
            fuelLevel: Math.round(state.fuel),
          }).exec();
        }

        return {
          vehicleId: vehicle._id,
          lat: parseFloat(state.lat.toFixed(6)),
          lng: parseFloat(state.lng.toFixed(6)),
          speed: Math.round(state.speed),
          heading: Math.round(state.heading),
          fuel: Math.round(state.fuel),
          targetCity: state.targetCity,
          timestamp: new Date().toISOString(),
        };
      });

      if (locationUpdates.length > 0) {
        io.emit('vehicle:locations', locationUpdates);
      }
    } catch (err) {
      console.error('Socket tracking error:', err.message);
    }
  }, 3000);

  // Simulate random system notifications every 45 seconds
  setInterval(() => {
    const events = [
      { type: 'vehicle_maintenance', title: 'Maintenance Alert', message: 'Vehicle TRK-001 is due for scheduled maintenance' },
      { type: 'shipment_delayed', title: 'Delivery Delayed', message: 'Shipment TRK-X delayed due to traffic congestion' },
      { type: 'system', title: 'System Update', message: 'Route optimization completed for 3 active deliveries' },
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    io.emit('notification:new', event);
  }, 45000);

  console.log('🚛 Vehicle tracking simulation started');
};

module.exports = { initTrackingSocket };
