import React, { useRef, useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
  Popup
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./route.css";

const getActivityBaseUrl = () => {
  if (process.env.REACT_APP_ACTIVITY_BASE_URL) {
    return process.env.REACT_APP_ACTIVITY_BASE_URL;
  }
  if (process.env.CODESPACES === "true" && process.env.CODESPACE_NAME) {
    return `https://${process.env.CODESPACE_NAME}-5300.app.github.dev`;
  }
  if (typeof window !== "undefined" && window.location.port === "3000") {
    return `${window.location.protocol}//${window.location.hostname}:5300`;
  }
  return "";
};

/* ---------------- Marker Fix ---------------- */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* ---------------- Helpers ---------------- */
const haversine = (a, b) => {
  const R = 6371;
  const dLat = (b[0] - a[0]) * Math.PI / 180;
  const dLon = (b[1] - a[1]) * Math.PI / 180;
  const la1 = a[0] * Math.PI / 180;
  const la2 = b[0] * Math.PI / 180;

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) *
    Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

const toNumber = (v) =>
  v === "" || v === null || v === undefined ? null : Number(v);

const getRouteDistance = (route) => {
  let d = 0;
  for (let i = 1; i < route.length; i++) {
    d += haversine(route[i - 1], route[i]);
  }
  return d;
};

const getExpectedDistanceKm = (minutes, speed) =>
  (minutes / 60) * speed;

const isValidRoute = (route) =>
  Array.isArray(route) && route.length >= 5;

/* ============ INPUT VALIDATION FUNCTIONS ============ */

/**
 * Validates latitude coordinate
 * Valid range: -90 to 90
 */
const isValidLatitude = (lat) => {
  const num = Number(lat);
  return !isNaN(num) && num >= -90 && num <= 90;
};

/**
 * Validates longitude coordinate
 * Valid range: -180 to 180
 */
const isValidLongitude = (lon) => {
  const num = Number(lon);
  return !isNaN(num) && num >= -180 && num <= 180;
};

/**
 * Validates a coordinate pair [lat, lon]
 */
const isValidCoordinate = (lat, lon) => {
  return isValidLatitude(lat) && isValidLongitude(lon);
};

/**
 * Validates distance input (in kilometers)
 * Must be positive number, max 100 km
 */
const isValidDistance = (km) => {
  const num = Number(km);
  return !isNaN(num) && num > 0 && num <= 100;
};

/**
 * Validates time input (in minutes)
 * Must be positive number, max 480 minutes (8 hours)
 */
const isValidTime = (minutes) => {
  const num = Number(minutes);
  return !isNaN(num) && num > 0 && num <= 480;
};

/**
 * Validates radius for park search (in kilometers)
 * Must be positive number, max 25 km
 */
const isValidSearchRadius = (km) => {
  const num = Number(km);
  return !isNaN(num) && num > 0 && num <= 25;
};

/**
 * Sanitizes string inputs to prevent injection attacks
 * Removes potentially harmful characters
 */
const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/[<>"']/g, '');
};

/**
 * Validates Overpass API query parameters
 */
const validateParksQuery = (lat, lon, radiusKm) => {
  if (!isValidCoordinate(lat, lon)) {
    throw new Error('Invalid coordinates: latitude must be -90 to 90, longitude must be -180 to 180');
  }
  if (!isValidSearchRadius(radiusKm)) {
    throw new Error('Invalid search radius: must be 0 to 25 km');
  }
  return true;
};

/**
 * Validates OSRM route parameters
 */
const validateRouteParams = (fromLat, fromLon, toLat, toLon) => {
  if (!isValidCoordinate(fromLat, fromLon)) {
    throw new Error('Invalid starting coordinates');
  }
  if (!isValidCoordinate(toLat, toLon)) {
    throw new Error('Invalid destination coordinates');
  }
  return true;
};

/**
 * Validates suggested route parameters
 */
const validateSuggestedRouteParams = (lat, lon, km) => {
  if (!isValidCoordinate(lat, lon)) {
    throw new Error('Invalid current location coordinates');
  }
  if (!isValidDistance(km)) {
    throw new Error('Invalid distance: must be 0.1 to 100 km');
  }
  return true;
};

/* ============ PARKS HELPER FUNCTIONS ============ */
async function getNearbyParks(lat, lon, radiusKm = 4) {
  // Validate input parameters
  try {
    validateParksQuery(lat, lon, radiusKm);
  } catch (validationErr) {
    console.error('Parks query validation failed:', validationErr.message);
    alert('Invalid location or search radius: ' + validationErr.message);
    return [];
  }

  const radiusMeters = radiusKm * 1000;

  const query = `
    [out:json][timeout:25];
    (
      node(around:${radiusMeters},${lat},${lon})["leisure"~"park|garden|playground"];
      way(around:${radiusMeters},${lat},${lon})["leisure"~"park|garden|playground"];
      relation(around:${radiusMeters},${lat},${lon})["leisure"~"park|garden|playground"];
      way(around:${radiusMeters},${lat},${lon})["landuse"="recreation_ground"];
    );
    out center geom;
  `;

  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: "data=" + encodeURIComponent(query)
    });

    if (!res.ok) {
      throw new Error(`Overpass error ${res.status}`);
    }

    const data = await res.json();

    if (!data.elements || data.elements.length === 0) {
      return [];
    }

    return data.elements
      .map((el, idx) => {
        const latVal = el.lat ?? el.center?.lat;
        const lonVal = el.lon ?? el.center?.lon;

        if (!latVal || !lonVal || !isValidCoordinate(latVal, lonVal)) {
          console.warn(`Skipping park with invalid coordinates: [${latVal}, ${lonVal}]`);
          return null;
        }

        return {
          id: el.id,
          name: sanitizeString(el.tags?.name || `Nearby Park ${idx + 1}`),
          lat: latVal,
          lon: lonVal
        };
      })
      .filter(Boolean);

  } catch (err) {
    console.error("Overpass API failed:", err);
    return [];
  }
}

async function getRouteToPark(fromLat, fromLon, toLat, toLon) {
  try {
    validateRouteParams(fromLat, fromLon, toLat, toLon);
  } catch (validationErr) {
    console.error('Route validation failed:', validationErr.message);
    alert('Invalid route coordinates: ' + validationErr.message);
    return [];
  }

  const url =
    `https://router.project-osrm.org/route/v1/foot/${fromLon},${fromLat};${toLon},${toLat}?overview=full&geometries=geojson`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    
    if (data.routes && data.routes[0] && data.routes[0].geometry && data.routes[0].geometry.coordinates) {
      const coords = data.routes[0].geometry.coordinates;
      if (Array.isArray(coords) && coords.length > 0) {
        return coords.map(([lng, lat]) => {
          if (!isValidCoordinate(lat, lng)) {
            console.warn(`Skipping invalid coordinate in route: [${lat}, ${lng}]`);
            return null;
          }
          return [lat, lng];
        }).filter(Boolean);
      }
    }
    return [];
  } catch (error) {
    console.error("Error fetching route to park:", error);
    return [];
  }
}


/* ---------------- Park Marker Component ---------------- */
function ParkMarker({ park, distance, onSelect }) {
  const greenIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  return (
    <Marker
      position={[park.lat, park.lon]}
      icon={greenIcon}
      eventHandlers={{
        click: () => onSelect(park)
      }}
    >
      <Popup>
        <div style={{ textAlign: "center" }}>
          <strong style={{ color: "black", fontSize: "16px" }}>{park.name}</strong>
          <br />
          <div style={{ color: "black", fontSize: "15px", marginTop: "6px" }}>
            Distance: {distance.toFixed(4)} km
          </div>
          <br />
          <button
            onClick={() => onSelect(park)}
            style={{
              marginTop: "8px",
              padding: "4px 8px",
              backgroundColor: "#4CAF50",
              color: "black",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Route to Park
          </button>
        </div>
      </Popup>
    </Marker>
  );
}

function RecenterMap({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      try {
        map.setView(position, map.getZoom());
      } catch (e) {
        // ignore if map not ready
      }
    }
  }, [position, map]);

  return null;
}

/* ---------------- OSRM base route ---------------- */
async function getSuggestedRoute(lat, lon, km) {
   try {
    validateSuggestedRouteParams(lat, lon, km);
  } catch (validationErr) {
    console.error('Suggested route validation failed:', validationErr.message);
    throw validationErr;
  }

  const delta = km * 0.009;

  const coords = [
    `${lon},${lat}`,
    `${lon},${lat + delta}`,
    `${lon + delta},${lat + delta}`,
    `${lon + delta},${lat}`,
    `${lon},${lat}`
  ].join(";");

  const url =
    `https://router.project-osrm.org/route/v1/foot/${coords}?overview=full&geometries=geojson`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!data.routes || !data.routes[0] || !data.routes[0].geometry) {
      console.error('Invalid OSRM response structure');
      return [];
    }

    // Validate each coordinate in the route response
    return data.routes[0].geometry.coordinates.map(([lng, lat]) => {
      if (!isValidCoordinate(lat, lng)) {
        console.warn(`Skipping invalid coordinate in suggested route: [${lat}, ${lng}]`);
        return null;
      }
      return [lat, lng];
    }).filter(Boolean);
  } catch (error) {
    console.error('Error fetching suggested route:', error);
    return [];
  }
}

/* ---------------- Accurate route (ROBUST) ---------------- */
async function getAccurateRoute(lat, lon, targetKm) {
  let guessKm = Math.max(targetKm, 0.6); // OSRM stability floor
  let route = [];

  for (let i = 0; i < 6; i++) {
    route = await getSuggestedRoute(lat, lon, guessKm);

    if (!isValidRoute(route)) {
      guessKm += 0.4;
      continue;
    }

    const actualKm = getRouteDistance(route);
    const error = targetKm - actualKm;

    if (Math.abs(error) < 0.15) break;

    guessKm += error * 0.6;
    guessKm = Math.max(guessKm, 0.6);
  }

  return route;
}

/* ---------------- Main Component ---------------- */
export default function RoutePath() {
  const [position, setPosition] = useState(null);
  const [trackedPath, setTrackedPath] = useState([]);
  const [suggestedRoute, setSuggestedRoute] = useState([]);
  const [time, setTime] = useState(0);
  const [distance, setDistance] = useState(0);
  const [activityType, setActivityType] = useState("");
  const [warning, setWarning] = useState("");

  const [targetKm, setTargetKm] = useState("");
  const [targetTime, setTargetTime] = useState("");

  // Parks state
  const [parks, setParks] = useState([]);
  const [selectedPark, setSelectedPark] = useState(null);
  const [routeToPark, setRouteToPark] = useState([]);
  const [parkLoading, setParkLoading] = useState(false);

  const watchId = useRef(null);
  const timerRef = useRef(null);

  // Try to obtain the user's current location on first render
  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = [pos.coords.latitude, pos.coords.longitude];
        setPosition(point);
      },
      (err) => {
        // If permission denied or error, keep default center
        console.warn('Geolocation unavailable, using default center', err);
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }, []);

  /* ---------------- Start tracking ---------------- */
  const startTracking = () => {
    if (!navigator.geolocation) return;
    if (watchId.current !== null) return;

    if (!timerRef.current) {
      timerRef.current = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }

    watchId.current = navigator.geolocation.watchPosition(
      pos => {
        const point = [pos.coords.latitude, pos.coords.longitude];
        setPosition(point);

        setTrackedPath(prev => {
          if (prev.length > 0) {
            const d = haversine(prev[prev.length - 1], point);
            setDistance(x => x + d);

            if (
              suggestedRoute.length &&
              suggestedRoute.every(r => haversine(r, point) > 0.05)
            ) {
              setWarning("⚠️ You are off route");
            } else {
              setWarning("");
            }
          }
          return [...prev, point];
        });
      },
      err => alert(err.message),
      { enableHighAccuracy: true }
    );
  };

  const pauseTracking = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  };

  const resetWorkout = () => {
    setTime(0);
    setDistance(0);
    setTrackedPath([]);
    setWarning("");
  };

  const stopTracking = async () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    clearInterval(timerRef.current);
    timerRef.current = null;

    // Save route data to backend
    if (trackedPath.length > 0 && distance > 0) {
      try {
        const routeData = {
          distance: parseFloat(distance.toFixed(2)),
          calories: calories,
          stepCount: Math.round(distance * 1312.5), // Approximate step count (1312.5 steps per km)
          time: time,
          pace: pace,
          activityType: activityType || "Walk",
          recordedAt: new Date().toISOString(),
          trackedPath: trackedPath
        };

        const response = await fetch(`${getActivityBaseUrl()}/gps-routes/save`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(routeData)
        });

        if (response.ok) {
          const result = await response.json();
          alert('✓ Route saved successfully!');
          console.log('Route saved:', result);
        } else {
          const error = await response.json();
          alert('Error saving route: ' + error.error);
          console.error('Failed to save route:', error);
        }
      } catch (error) {
        console.error('Error saving route:', error);
        alert('Failed to save route: ' + error.message);
      }
    }
  };

  /* ---------------- Parks handlers ---------------- */
  const handleFindParks = async () => {
    if (!position) {
      alert("Please wait for location to be detected");
      return;
    }

    // Validate current position before API call
    if (!isValidCoordinate(position[0], position[1])) {
      alert("Invalid GPS location detected");
      return;
    }


    setParkLoading(true);
    const nearbyParks = await getNearbyParks(position[0], position[1], 4);
    
    // Calculate distances to each park
    const parksWithDistance = nearbyParks.map(park => ({
      ...park,
      distance: haversine(position, [park.lat, park.lon])
    })).sort((a, b) => a.distance - b.distance);

    setParks(parksWithDistance);
    setParkLoading(false);

    if (parksWithDistance.length === 0) {
      alert("No parks found nearby!");
    }
  };

  const handleSelectPark = async (park) => {

    if (!park || !isValidCoordinate(park.lat, park.lon)) {
      alert("Invalid park location");
      return;
    }

    // Validate current position
    if (!position || !isValidCoordinate(position[0], position[1])) {
      alert("Invalid current location");
      return;
    }

    setSelectedPark(park);
    setSuggestedRoute([]);
    const route = await getRouteToPark(
      position[0],
      position[1],
      park.lat,
      park.lon
    );
    setRouteToPark(route);
  };

  const handleClearSelection = () => {
    setSelectedPark(null);
    setRouteToPark([]);
    setParks([]);
  };

  const handleClearSuggestedRoute = () => {
    setSuggestedRoute([]);
  };

  function FitRouteBounds({ route }) {
  const map = useMap();

  useEffect(() => {
    if (route && route.length > 1) {
      const bounds = route.map(p => [p[0], p[1]]);
      map.fitBounds(bounds, {
        padding: [50, 50],
        animate: true
      });
    }
  }, [route, map]);

  return null;
}

  /* ---------------- Suggest route ---------------- */
  const handleSuggest = async () => {
    if (!targetTime) {
      alert("Please enter time in minutes. Distance is optional.");
      return;
    }

    const minutes = Number(targetTime);
    const inputKm = toNumber(targetKm);

    if (!isValidTime(minutes)) {
      alert("Invalid time: must be 1 to 480 minutes (8 hours maximum)");
      return;
    }

    if (inputKm !== null && !isValidDistance(inputKm)) {
      alert("Invalid distance: must be 0.1 to 100 km");
      return;
    }


    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        if (!isValidCoordinate(lat, lon)) {
          alert("Invalid location received from GPS");
          return;
        }

        setPosition([lat, lon]);

        const minutes = Number(targetTime);
        const inputKm = toNumber(targetKm);

        const baseKm = inputKm ?? getExpectedDistanceKm(minutes, 4);
        const requiredSpeed = (baseKm / minutes) * 60;

        let type = "";
        let warningText = "";

        if (requiredSpeed <= 5) {
          type = "Walk";
        } else if (requiredSpeed <= 8) {
          type = "Jog";
        } else {
          type = "TooAggressive";
          // warningText = "⚠️ Goal too aggressive for the given time";
        }

        setActivityType(type);
        setWarning(warningText);

        const speed =
          type === "Jog" ? 8 :
          type === "Walk" ? 5 :
          8;

        const expectedKm =
          inputKm ?? getExpectedDistanceKm(minutes, speed);

        const route = await getAccurateRoute(lat, lon, expectedKm);
        setSuggestedRoute(route);
      },
      err => alert(err.message),
      { enableHighAccuracy: true }
    );
  };

  const pace =
    distance > 0 ? (time / 60 / distance).toFixed(2) : "--";
  const calories = Math.round(distance * 60);

  const formatTime = () =>
    `${Math.floor(time / 60)}:${(time % 60)
      .toString()
      .padStart(2, "0")}`;

  const DEFAULT_CENTER = [51.505, -0.09];

  return (
    <div className="route-page">
      <div className="route-header">
        <h2>🏃 Find and track your path</h2>

        <div className="route-line-two">
          <div className="route-input-group">
            <label>Distance (KM)</label>
            <input
              type="number"
              placeholder="Optional"
              value={targetKm}
              onChange={e => setTargetKm(e.target.value)}
            />
          </div>
          <div className="route-input-group">
            <label>Duration (min)</label>
            <input
              type="number"
              placeholder="Required"
              value={targetTime}
              onChange={e => setTargetTime(e.target.value)}
            />
          </div>
          <button onClick={handleSuggest}>Suggest</button>
          {suggestedRoute.length > 0 && !selectedPark && (
            <button onClick={handleClearSuggestedRoute}>✕ Clear</button>
          )}
        </div>

        <div className="route-recommendation">
          {activityType === "Walk" && <p>🚶 Recommended: Walking</p>}
          {activityType === "Jog" && <p>🏃 Recommended: Jogging</p>}
          {activityType === "TooAggressive" && (
            <p style={{ color: "orange" }}>
              ⚠️ Goal too aggressive for the given time
            </p>
          )}

          <p style={{ color: "yellow" }}>{warning}</p>
        </div>

        <div className="route-line-three">
          <div className="route-actions">
            <div className="action-buttons-row">
              <button onClick={startTracking}>▶ Start</button>
              <button onClick={pauseTracking}>⏸ Pause</button>
              <button onClick={resetWorkout}>🔄 Reset</button>
              <button onClick={stopTracking}>⏹ Stop</button>
            </div>
            <div className="action-buttons-row">
              <button onClick={handleFindParks} disabled={parkLoading || !position}>
                {parkLoading ? "🔍 Finding parks..." : "🌳 Find Nearby Parks"}
              </button>
              {selectedPark && (
                <button onClick={handleClearSelection}>✕ Clear Park Route</button>
              )}
            </div>
          </div>

          <div className="route-stats">
            ⏱ {formatTime()} | 📏 {distance.toFixed(2)} km |
            ⚡ {pace} min/km | 🔥 {calories} kcal
          </div>
        </div>

        {parks.length > 0 && !selectedPark && (
          <div className="parks-list">
            <h3>Nearby Parks</h3>
            {parks.slice(0, 10).map((park) => (
              <div
                key={park.id ?? `${park.name}-${park.lat}-${park.lon}`}
                className="park-item"
                onClick={() => handleSelectPark(park)}
              >
                📍 <strong>{park.name}</strong> - {park.distance.toFixed(2)} km
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="route-map-wrapper">
        <MapContainer
          center={position || DEFAULT_CENTER}
          zoom={15}
          className="route-map"
          zoomControl={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          touchZoom={false}
          boxZoom={false}
          keyboard={false}
          dragging={true}
          whenReady={(map) =>
            setTimeout(() => map.target.invalidateSize(), 300)
          }
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          <RecenterMap position={position} />

          {selectedPark && routeToPark && routeToPark.length > 0 ? (
            <>
              {/* Show greyed out suggested route when park is selected */}
              {suggestedRoute && suggestedRoute.length > 0 && (
                <Polyline positions={suggestedRoute} color="lightgray" weight={6} opacity={0.4} />
              )}
              {/* Show route to selected park */}
              {routeToPark.length > 0 && (
                <>
                  <Polyline positions={routeToPark} color="green" weight={6} />
                  <FitRouteBounds route={routeToPark} />
                </>
              )}
            </>
          ) : (
            <>
              {suggestedRoute && suggestedRoute.length > 0 && (
                <>
                  <Polyline positions={suggestedRoute} color="red" weight={6} />
                  <FitRouteBounds route={suggestedRoute} />
                </>
              )}
            </>
          )}

          {trackedPath && trackedPath.length > 1 && (
            <Polyline positions={trackedPath} color="darkblue" weight={3} />
          )}

          {/* Render park markers */}
          {parks && parks.length > 0 && parks.map((park) => (
            !selectedPark && park && (
              <ParkMarker
                key={park.id ?? `${park.name}-${park.lat}-${park.lon}`}
                park={park}
                distance={park.distance}
                onSelect={handleSelectPark}
              />
            )
          ))}

          {/* Show selected park marker */}
          {selectedPark && selectedPark.lat && selectedPark.lon && (
            <Marker position={[selectedPark.lat, selectedPark.lon]}>
              <Popup>
                <div style={{ textAlign: "center" }}>
                  <strong>{selectedPark.name}</strong>
                  <br />
                  <button
                    onClick={handleClearSelection}
                    style={{
                      marginTop: "8px",
                      padding: "4px 8px",
                      backgroundColor: "#f44336",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </Popup>
            </Marker>
          )}

          {position && position.length === 2 && <Marker position={position} />}
        </MapContainer>
      </div>
    </div>
  );
}

