// ─── Firebase Config ───────────────────────────────────────────────
const firebaseConfig = {
  databaseURL: "https://vehitrack-5bddd-default-rtdb.firebaseio.com/"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// ─── State ─────────────────────────────────────────────────────────
let vehicleLat = null, vehicleLng = null;
let stopLat = null, stopLng = null;
let avgSpeedKmh = 40;
let map, vehicleMarker, stopMarker, routeLine;
let prevLat = null, prevLng = null, prevTime = null;

// ─── Map Init ──────────────────────────────────────────────────────
map = L.map('map').setView([11.1085, 77.3411], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

const vehicleIcon = L.divIcon({
  html: '<div style="font-size:28px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">🚗</div>',
  iconSize: [36, 36], iconAnchor: [18, 18], className: ''
});
const stopIcon = L.divIcon({
  html: '<div style="font-size:28px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">📍</div>',
  iconSize: [36, 36], iconAnchor: [18, 36], className: ''
});

// ─── Firebase Listener ─────────────────────────────────────────────
db.ref('vehicle/location').on('value', snap => {
  const d = snap.val();
  if (!d) return;

  const lat = parseFloat(d.latitude);
  const lng = parseFloat(d.longitude);
  const now = Date.now();

  vehicleLat = lat;
  vehicleLng = lng;

  // Speed from consecutive points
  let speed = 0;
  if (prevLat !== null && prevTime !== null) {
    const distKm = haversine(prevLat, prevLng, lat, lng);
    const hrs = (now - prevTime) / 3600000;
    speed = hrs > 0 ? distKm / hrs : 0;
    speed = Math.min(speed, 180);
  }
  prevLat = lat; prevLng = lng; prevTime = now;

  // Update UI
  document.getElementById('latVal').textContent = lat.toFixed(6);
  document.getElementById('lngVal').textContent = lng.toFixed(6);
  document.getElementById('satVal').textContent = d.satellites ?? '--';
  document.getElementById('hdopVal').textContent = d.hdop ?? '--';
  document.getElementById('speedVal').textContent = speed.toFixed(1) + ' km/h';
  document.getElementById('lastUpdate').textContent = new Date().toLocaleTimeString();

  setStatus('live', 'Live');

  // Map marker
  if (!vehicleMarker) {
    vehicleMarker = L.marker([lat, lng], { icon: vehicleIcon }).addTo(map)
      .bindPopup('<b>Vehicle</b>').openPopup();
  } else {
    vehicleMarker.setLatLng([lat, lng]);
  }

  updateETA();
}, err => {
  setStatus('error', 'Error');
  console.error(err);
});

// ─── Set Stop ──────────────────────────────────────────────────────
document.getElementById('setStopBtn').addEventListener('click', () => {
  stopLat = parseFloat(document.getElementById('stopLat').value);
  stopLng = parseFloat(document.getElementById('stopLng').value);
  avgSpeedKmh = parseFloat(document.getElementById('avgSpeed').value) || 40;

  if (isNaN(stopLat) || isNaN(stopLng)) return alert('Enter valid coordinates.');

  if (!stopMarker) {
    stopMarker = L.marker([stopLat, stopLng], { icon: stopIcon }).addTo(map)
      .bindPopup('<b>My Stop</b>').openPopup();
  } else {
    stopMarker.setLatLng([stopLat, stopLng]);
  }
  map.fitBounds([[stopLat, stopLng], [vehicleLat ?? stopLat, vehicleLng ?? stopLng]], { padding: [40,40] });
  updateETA();
});

document.getElementById('recenterBtn').addEventListener('click', () => {
  if (vehicleLat) map.setView([vehicleLat, vehicleLng], 15);
});

// ─── ETA Calculation ───────────────────────────────────────────────
function updateETA() {
  if (!vehicleLat || !stopLat) return;

  const dist = haversine(vehicleLat, vehicleLng, stopLat, stopLng);
  const etaMins = (dist / avgSpeedKmh) * 60;
  const arrivalTime = new Date(Date.now() + etaMins * 60000);

  document.getElementById('distVal').textContent = dist.toFixed(2) + ' km';
  document.getElementById('etaVal').textContent = etaMins < 1
    ? '< 1 min' : Math.round(etaMins) + ' min';

  // Draw route line
  if (routeLine) map.removeLayer(routeLine);
  routeLine = L.polyline([[vehicleLat, vehicleLng],[stopLat, stopLng]], {
    color: '#4f46e5', weight: 3, dashArray: '8 6', opacity: 0.8
  }).addTo(map);

  // Timeline
  const tl = document.getElementById('timeline');
  tl.innerHTML = `
    <div class="tl-item">
      <div class="tl-dot green"></div>
      <div><div class="tl-label">Vehicle Location</div><div class="tl-sub">\${vehicleLat.toFixed(5)}, \${vehicleLng.toFixed(5)}</div></div>
    </div>
    <div class="tl-item">
      <div class="tl-dot blue"></div>
      <div><div class="tl-label">Distance to Stop</div><div class="tl-sub">\${dist.toFixed(2)} km via road est.</div></div>
    </div>
    <div class="tl-item">
      <div class="tl-dot purple"></div>
      <div><div class="tl-label">Estimated Arrival</div><div class="tl-sub">\${arrivalTime.toLocaleTimeString()} (~\${Math.round(etaMins)} min)</div></div>
    </div>
  `;
}

// ─── Haversine Formula ─────────────────────────────────────────────
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
            Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ─── Status Helper ─────────────────────────────────────────────────
function setStatus(cls, text) {
  const dot = document.getElementById('statusDot');
  dot.className = 'status-dot ' + cls;
  document.getElementById('statusText').textContent = text;
}