// frontend/src/pages/Home.jsx
import React, { useEffect, useState, useRef, useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
}); // Its sole responsibility is to make sure the default blue pin + shadow appear correctly on the map.

function Routing({ from, to }) {
  const map = useMap(); // gets the Leaflet map instance.
  useEffect(() => {
    if (!from || !to) return;
    let control = L.Routing.control({
      waypoints: [L.latLng(from[1], from[0]), L.latLng(to[1], to[0])],
      router: L.Routing.osrmv1({ serviceUrl: 'https://router.project-osrm.org/route/v1' }),
      show: false,
      addWaypoints: false,
      routeWhileDragging: false
    }).addTo(map);
    return () => {
      try { control.remove(); } catch (e) {}
      control = null;
    };
  }, [from, to, map]);
  return null;
}
// The Routing function’s responsibility is to display a live route line between the user’s location and a chosen charging station, 
// and to remove/update it cleanly when needed.

export default function Home() {
  const [stations, setStations] = useState([]);
  const [userPos, setUserPos] = useState(null); // [lng, lat]
  const [selected, setSelected] = useState(null);
  const mapRef = useRef(null);
  const { user, logout } = useContext(AuthContext);

  function getCurrentPositionPromise() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject(new Error('Geolocation not supported'));
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve([pos.coords.longitude, pos.coords.latitude]),
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }

  // getCurrentPositionPromise is responsible for retrieving the user’s current GPS coordinates in a Promise-friendly way, making it easy for the app to know where the user is and update the map + stations accordingly.

  async function fetchStations(lng, lat) {
    try {
      const q = lng && lat ? `?lng=${lng}&lat=${lat}&maxDistanceMeters=50000` : '';
      const res = await api.get('/stations' + q, { headers: { 'Cache-Control': 'no-cache' }});
      setStations(res.data || []);
    } catch (e) {
      console.error('Failed to fetch stations', e);
      setStations([]);
    }
  } // fetchStations(lng, lat) takes the user’s coordinates, not the stations.Those coordinates are passed to the backend so it can find nearby stations and return their coordinates.

  useEffect(() => {
    (async () => {
      try {
        const coords = await getCurrentPositionPromise();
        setUserPos(coords);
        if (mapRef.current) mapRef.current.setView([coords[1], coords[0]], 12);
        fetchStations(coords[0], coords[1]);
      } catch (err) {
        console.warn('Geolocation unavailable (fetching stations without coords).', err.message);
        fetchStations();
      }
    })();
  }, []);

  async function locateNow() {
    try {
      const coords = await getCurrentPositionPromise();
      setUserPos(coords);
      if (mapRef.current) mapRef.current.setView([coords[1], coords[0]], 12, { animate: true });
      fetchStations(coords[0], coords[1]);
    } catch (err) {
      alert('Unable to get your location: ' + (err.message || 'Permission denied or unavailable'));
    }
  }

  function onMapCreated(mapInstance) {
    mapRef.current = mapInstance;
  }

  function startNavigation(station) {
    if (!station || !station.location || !station.location.coordinates) return alert('Station coordinates not available');
    const destLat = station.location.coordinates[1];
    const destLng = station.location.coordinates[0];
    if (!userPos) {
      alert('We need your current location first.');
      return;
    }
    const origin = `${userPos[1]},${userPos[0]}`;
    const dest = `${destLat},${destLng}`;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}&travelmode=driving`;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) window.location.href = url;
    else window.open(url, '_blank');
  }

  const center = userPos ? [userPos[1], userPos[0]] : [20.5937, 78.9629];

  return (
    <div className='page'>
      <aside className='sidebar'>
        <div className='topbox'>
          <div className='brand'><strong>EV Charging</strong></div>

          {/* actions row - now uses flex and places login/register or welcome+logout cleanly */}
          <div className='actions-row' style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 14 }}>Welcome, <strong>{user.name}</strong></div>
                <div>
                  <button className="btn btn-secondary" onClick={logout}>Logout</button>
                </div>
              </div>
            ) : (
              <div style={{ display:'flex', gap: '8px' }}>
                <a href="/login" className="btn btn-primary">Login</a>
                <a href="/register" className="btn btn-secondary">Register</a>
              </div>
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <button className="btn btn-primary" onClick={locateNow}>
              Use my current location
            </button>
          </div>

          <div className='count' style={{ marginTop: 8 }}>Stations loaded: {stations.length}</div>
        </div>

        <h3>Charging Stations</h3>
        <ul>
          {stations.map(s => (
            <li key={s._id}>
              <div onClick={() => setSelected(s)} style={{cursor:'pointer'}}>
                <strong>{s.name}</strong><br/>
                {s.address} • ₹{s.pricePerKWh}/kWh
              </div>
              <div style={{marginTop:6}}>
                <button className="btn btn-secondary" onClick={() => startNavigation(s)}>
                  Start navigation
                </button>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      <div className='mapwrap'>
        <MapContainer center={center} zoom={6} style={{ height: '100%', width: '100%' }} whenCreated={onMapCreated}>
          <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
          {userPos && <Marker position={[userPos[1], userPos[0]]}><Popup>Your location</Popup></Marker>}
          {stations.map(s => (
            <Marker key={s._id} position={[s.location.coordinates[1], s.location.coordinates[0]]}>
              <Popup>
                <div>
                  <strong>{s.name}</strong><br/>{s.address}<br/>₹{s.pricePerKWh}/kWh
                </div>
                <div style={{marginTop:8}}>
                  <button className="btn btn-primary" onClick={() => startNavigation(s)}>
                    Start navigation
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
          {selected && userPos && <Routing from={userPos} to={selected.location.coordinates} />}
        </MapContainer> {/* This Tag is responsible for loading the map */}
      </div>
    </div>
  );
}
