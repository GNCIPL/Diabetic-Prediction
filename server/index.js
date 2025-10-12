"use strict";

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// --- In-memory state (demo only; use a DB in production) ---
/** @type {Map<string, { driverId: string, socketId: string, location?: { lat: number, lng: number }, available: boolean, lastSeen: number, currentRideId?: string }>} */
const driversById = new Map();
/** @type {Map<string, string>} */
const driverIdBySocketId = new Map();
/** @type {Map<string, { riderId: string, socketId: string }>} */
const ridersBySocketId = new Map();
/** @type {Map<string, { id: string, riderSocketId: string, pickup: { lat: number, lng: number }, dropoff: { lat: number, lng: number }, status: string, driverId?: string, priceUsd?: number, distanceKm?: number, createdAt: number }>} */
const ridesById = new Map();
/** @type {Map<string, { driverQueue: Array<{ driverId: string, distanceKm: number }>, index: number, timer?: NodeJS.Timeout }>} */
const rideOffers = new Map();

const MAX_MATCH_RADIUS_KM = 15; // demo radius
const OFFER_TTL_MS = 15000; // driver has 15s to accept

// --- Utility functions ---
function toRad(value) {
  return (value * Math.PI) / 180;
}

function haversineDistanceKm(a, b) {
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDlat = Math.sin(dLat / 2);
  const sinDlon = Math.sin(dLon / 2);

  const h = sinDlat * sinDlat + Math.cos(lat1) * Math.cos(lat2) * sinDlon * sinDlon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

function estimatePriceUsd(distanceKm) {
  const base = 2.5; // $
  const perKm = 1.2; // $/km
  return Math.max(base + perKm * distanceKm, base);
}

function getAvailableDriversNear(pickup, maxKm) {
  const candidates = [];
  for (const [driverId, driver] of driversById.entries()) {
    if (!driver.available || !driver.location) continue;
    const distanceKm = haversineDistanceKm(pickup, driver.location);
    if (distanceKm <= maxKm) {
      candidates.push({ driverId, distanceKm });
    }
  }
  candidates.sort((a, b) => a.distanceKm - b.distanceKm);
  return candidates;
}

function markDriverAvailability(driverId, available) {
  const driver = driversById.get(driverId);
  if (!driver) return;
  driver.available = available;
  driver.lastSeen = Date.now();
}

function clearRideOfferTimer(rideId) {
  const offer = rideOffers.get(rideId);
  if (offer && offer.timer) {
    clearTimeout(offer.timer);
    offer.timer = undefined;
  }
}

function notifyRider(riderSocketId, event, payload) {
  const socket = io.sockets.sockets.get(riderSocketId);
  if (socket) socket.emit(event, payload);
}

function notifyDriver(driverId, event, payload) {
  const driver = driversById.get(driverId);
  if (!driver) return;
  const socket = io.sockets.sockets.get(driver.socketId);
  if (socket) socket.emit(event, payload);
}

function getRideCurrentDriverSocket(rideId) {
  const ride = ridesById.get(rideId);
  if (!ride || !ride.driverId) return undefined;
  const driver = driversById.get(ride.driverId);
  if (!driver) return undefined;
  return io.sockets.sockets.get(driver.socketId);
}

function offerRideToNextDriver(rideId) {
  const ride = ridesById.get(rideId);
  const offer = rideOffers.get(rideId);
  if (!ride || !offer) return;

  // If we've exhausted the queue, notify rider
  if (offer.index >= offer.driverQueue.length) {
    ride.status = "no_driver";
    notifyRider(ride.riderSocketId, "ride:no_driver", { rideId: ride.id });
    rideOffers.delete(rideId);
    return;
  }

  const { driverId, distanceKm } = offer.driverQueue[offer.index];
  offer.index += 1; // advance for next attempt if needed

  // Send offer to driver
  notifyDriver(driverId, "ride:offer", {
    rideId: ride.id,
    pickup: ride.pickup,
    dropoff: ride.dropoff,
    distanceKm,
    priceUsd: ride.priceUsd,
    ttlMs: OFFER_TTL_MS,
  });

  // Start TTL timer
  clearRideOfferTimer(rideId);
  offer.timer = setTimeout(() => {
    // timeout -> try next driver
    offerRideToNextDriver(rideId);
  }, OFFER_TTL_MS);
}

// --- Socket handlers ---
io.on("connection", (socket) => {
  // Rider comes online (optional registration)
  socket.on("rider:online", (payload, ack) => {
    const riderId = payload?.riderId || uuidv4();
    ridersBySocketId.set(socket.id, { riderId, socketId: socket.id });
    if (typeof ack === "function") ack({ riderId });
  });

  // Driver goes online / available
  socket.on("driver:online", (payload, ack) => {
    const existingDriverId = payload?.driverId;
    const driverId = existingDriverId || uuidv4();
    const location = payload?.location;

    driversById.set(driverId, {
      driverId,
      socketId: socket.id,
      location,
      available: true,
      lastSeen: Date.now(),
      currentRideId: undefined,
    });
    driverIdBySocketId.set(socket.id, driverId);

    if (typeof ack === "function") ack({ driverId });
  });

  // Driver shares location updates
  socket.on("driver:location", (payload) => {
    const driverId = driverIdBySocketId.get(socket.id);
    if (!driverId) return;
    const driver = driversById.get(driverId);
    if (!driver) return;
    driver.location = payload?.location || driver.location;
    driver.lastSeen = Date.now();

    // Forward to rider if on an active ride
    if (driver.currentRideId) {
      const ride = ridesById.get(driver.currentRideId);
      if (ride) {
        notifyRider(ride.riderSocketId, "driver:location", {
          rideId: ride.id,
          driverId,
          location: driver.location,
        });
      }
    }
  });

  // Rider requests a ride
  socket.on("ride:request", (payload, ack) => {
    const pickup = payload?.pickup;
    const dropoff = payload?.dropoff;
    if (!pickup || !dropoff) {
      if (typeof ack === "function") ack({ ok: false, error: "pickup and dropoff required" });
      return;
    }

    const distanceKm = haversineDistanceKm(pickup, dropoff);
    const priceUsd = Number(estimatePriceUsd(distanceKm).toFixed(2));
    const rideId = uuidv4();

    const ride = {
      id: rideId,
      riderSocketId: socket.id,
      pickup,
      dropoff,
      status: "requested",
      priceUsd,
      distanceKm,
      createdAt: Date.now(),
    };
    ridesById.set(rideId, ride);

    // Build candidate driver queue
    const driverQueue = getAvailableDriversNear(pickup, MAX_MATCH_RADIUS_KM);
    rideOffers.set(rideId, { driverQueue, index: 0 });

    // Acknowledge request to rider with quote
    if (typeof ack === "function") ack({ ok: true, rideId, priceUsd, distanceKm });

    if (driverQueue.length === 0) {
      ride.status = "no_driver";
      notifyRider(socket.id, "ride:no_driver", { rideId });
      rideOffers.delete(rideId);
      return;
    }

    offerRideToNextDriver(rideId);
  });

  // Driver accepts ride
  socket.on("ride:accept", (payload, ack) => {
    const rideId = payload?.rideId;
    const driverId = driverIdBySocketId.get(socket.id);
    const ride = rideId ? ridesById.get(rideId) : undefined;

    if (!ride || !driverId) {
      if (typeof ack === "function") ack({ ok: false, error: "ride or driver not found" });
      return;
    }

    // Assign driver to ride (first come wins)
    if (ride.status === "accepted" || ride.status === "in_progress") {
      if (typeof ack === "function") ack({ ok: false, error: "ride already accepted" });
      return;
    }

    clearRideOfferTimer(rideId);

    ride.status = "accepted";
    ride.driverId = driverId;

    const driver = driversById.get(driverId);
    if (driver) {
      driver.available = false;
      driver.currentRideId = rideId;
    }

    // Create a private room for the ride
    socket.join(`ride:${rideId}`);
    const riderSocket = io.sockets.sockets.get(ride.riderSocketId);
    if (riderSocket) riderSocket.join(`ride:${rideId}`);

    notifyRider(ride.riderSocketId, "ride:accepted", {
      rideId,
      driverId,
      driverLocation: driver?.location,
      priceUsd: ride.priceUsd,
      distanceKm: ride.distanceKm,
    });

    notifyDriver(driverId, "ride:confirmed", { rideId });

    if (typeof ack === "function") ack({ ok: true });
  });

  // Driver rejects offer
  socket.on("ride:reject", (payload, ack) => {
    const rideId = payload?.rideId;
    const driverId = driverIdBySocketId.get(socket.id);
    if (!rideId || !driverId) {
      if (typeof ack === "function") ack({ ok: false });
      return;
    }

    // Simply move to the next driver in queue
    offerRideToNextDriver(rideId);
    if (typeof ack === "function") ack({ ok: true });
  });

  // Rider cancels before start
  socket.on("ride:cancel", (payload, ack) => {
    const rideId = payload?.rideId;
    const ride = rideId ? ridesById.get(rideId) : undefined;
    if (!ride) {
      if (typeof ack === "function") ack({ ok: false });
      return;
    }

    clearRideOfferTimer(rideId);

    if (ride.driverId) {
      const driver = driversById.get(ride.driverId);
      if (driver) {
        driver.currentRideId = undefined;
        driver.available = true;
      }
      notifyDriver(ride.driverId, "ride:cancelled", { rideId });
    }

    ride.status = "cancelled";
    notifyRider(ride.riderSocketId, "ride:cancelled", { rideId });

    if (typeof ack === "function") ack({ ok: true });
  });

  // Driver indicates arrival
  socket.on("driver:arrived", (payload, ack) => {
    const rideId = payload?.rideId;
    const ride = rideId ? ridesById.get(rideId) : undefined;
    if (!ride) {
      if (typeof ack === "function") ack({ ok: false });
      return;
    }
    ride.status = "driver_arrived";
    notifyRider(ride.riderSocketId, "driver:arrived", { rideId });
    if (typeof ack === "function") ack({ ok: true });
  });

  // Trip started
  socket.on("ride:start", (payload, ack) => {
    const rideId = payload?.rideId;
    const ride = rideId ? ridesById.get(rideId) : undefined;
    if (!ride) {
      if (typeof ack === "function") ack({ ok: false });
      return;
    }
    ride.status = "in_progress";
    notifyRider(ride.riderSocketId, "ride:in_progress", { rideId });
    if (typeof ack === "function") ack({ ok: true });
  });

  // Trip ended
  socket.on("ride:end", (payload, ack) => {
    const rideId = payload?.rideId;
    const ride = rideId ? ridesById.get(rideId) : undefined;
    if (!ride) {
      if (typeof ack === "function") ack({ ok: false });
      return;
    }

    ride.status = "completed";

    // Free driver
    if (ride.driverId) {
      const driver = driversById.get(ride.driverId);
      if (driver) {
        driver.currentRideId = undefined;
        driver.available = true;
      }
    }

    io.to(`ride:${rideId}`).emit("ride:completed", { rideId, priceUsd: ride.priceUsd });

    if (typeof ack === "function") ack({ ok: true });
  });

  // Client disconnects
  socket.on("disconnect", () => {
    const driverId = driverIdBySocketId.get(socket.id);
    if (driverId) {
      driverIdBySocketId.delete(socket.id);
      const driver = driversById.get(driverId);
      if (driver) {
        driver.available = false;
        driver.socketId = ""; // mark offline
        driver.lastSeen = Date.now();

        // If on a ride, notify rider and try to reassign
        if (driver.currentRideId) {
          const rideId = driver.currentRideId;
          const ride = ridesById.get(rideId);
          if (ride && ride.status !== "completed" && ride.status !== "cancelled") {
            notifyRider(ride.riderSocketId, "driver:disconnected", { rideId });

            // Try to re-offer to next driver near pickup
            const driverQueue = getAvailableDriversNear(ride.pickup, MAX_MATCH_RADIUS_KM);
            rideOffers.set(rideId, { driverQueue, index: 0 });
            offerRideToNextDriver(rideId);
          }
        }
      }
    } else {
      // Rider disconnect cleanup
      const rider = ridersBySocketId.get(socket.id);
      if (rider) {
        ridersBySocketId.delete(socket.id);
      }
    }
  });
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${PORT}`);
});
