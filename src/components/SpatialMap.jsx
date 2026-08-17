import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Navigation, Compass, Layers, RefreshCw, LocateFixed } from 'lucide-react';

export default function SpatialMap({ telemetry }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const rocketMarkerRef = useRef(null);
  const trajectoryPolylineRef = useRef(null);
  const trajectoryCoordsRef = useRef([]);
  const tileLayerRef = useRef(null);

  const [mapType, setMapType] = useState('dark'); // 'dark' | 'satellite'
  const [distanceKm, setDistanceKm] = useState('0.00');

  // Sriharikota Launch Pad Coordinates
  const launchPadCoords = [13.082700, 80.270700];

  // Map Tile Providers
  const tiles = {
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
  };

  // Haversine formula to compute ground slant distance (km)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(2);
  };

  // Initialize Leaflet Map
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    // Create Leaflet Map Instance
    const map = L.map(container, {
      center: launchPadCoords,
      zoom: 12,
      zoomControl: false,
      attributionControl: false
    });
    mapInstanceRef.current = map;

    // Add Initial Dark Tile Layer
    const tileLayer = L.tileLayer(tiles.dark, {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(map);
    tileLayerRef.current = tileLayer;

    // Custom Icon for Ground Control Station
    const launchPadIcon = L.divIcon({
      className: 'custom-launchpad-icon',
      html: `<div style="background:#10B981; width:16px; height:16px; border-radius:50%; border:2px solid #ffffff; box-shadow:0 0 12px #10B981;"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });

    L.marker(launchPadCoords, { icon: launchPadIcon })
      .addTo(map)
      .bindPopup('<strong style="color:#10B981; font-family:monospace;">GROUND CONTROL - SRIHARIKOTA (SHAR)</strong>');

    // Custom Icon for Rocket Live Location Marker
    const rocketIcon = L.divIcon({
      className: 'custom-rocket-marker',
      html: `
        <div style="position:relative; width:32px; height:32px; display:flex; align-items:center; justify-content:center;">
          <div style="position:absolute; inset:0; border-radius:50%; background:rgba(6,182,212,0.4); border:1.5px solid #06B6D4; animation:ping 1.5s infinite;"></div>
          <div style="background:#06B6D4; width:18px; height:18px; border-radius:50%; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; box-shadow:0 0 15px #06B6D4;">
            <span style="font-size:10px;">🚀</span>
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const rocketMarker = L.marker(launchPadCoords, { icon: rocketIcon }).addTo(map);
    rocketMarkerRef.current = rocketMarker;

    // Flight Path Trajectory Polyline
    const polyline = L.polyline([launchPadCoords], {
      color: '#06B6D4',
      weight: 4,
      opacity: 0.95,
      dashArray: '4, 4'
    }).addTo(map);
    trajectoryPolylineRef.current = polyline;
    trajectoryCoordsRef.current = [launchPadCoords];

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Live Position & Trajectory Updates
  useEffect(() => {
    if (!mapInstanceRef.current || !telemetry) return;

    const lat = telemetry.latitude;
    const lon = telemetry.longitude;
    if (!lat || !lon) return;

    const newCoord = [lat, lon];

    // Update Rocket Marker
    if (rocketMarkerRef.current) {
      rocketMarkerRef.current.setLatLng(newCoord);
    }

    // Append to Polyline Trajectory
    trajectoryCoordsRef.current.push(newCoord);
    if (trajectoryPolylineRef.current) {
      trajectoryPolylineRef.current.setLatLngs(trajectoryCoordsRef.current);
    }

    // Compute Distance
    const dist = calculateDistance(launchPadCoords[0], launchPadCoords[1], lat, lon);
    setDistanceKm(dist);
  }, [telemetry]);

  // Recenter Map
  const handleRecenter = () => {
    if (mapInstanceRef.current && telemetry.latitude && telemetry.longitude) {
      mapInstanceRef.current.flyTo([telemetry.latitude, telemetry.longitude], 13, { duration: 1.2 });
    }
  };

  // Clear Trajectory
  const handleClearTrajectory = () => {
    trajectoryCoordsRef.current = [[telemetry.latitude, telemetry.longitude]];
    if (trajectoryPolylineRef.current) {
      trajectoryPolylineRef.current.setLatLngs(trajectoryCoordsRef.current);
    }
  };

  // Toggle Map Tiles
  const toggleMapTile = () => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const nextType = mapType === 'dark' ? 'satellite' : 'dark';
    setMapType(nextType);
    tileLayerRef.current.setUrl(tiles[nextType]);
  };

  return (
    <div className="relative w-full h-[340px] rounded-2xl glass-panel border border-cyan-500/30 overflow-hidden flex flex-col font-mono">
      {/* Map Control Bar Overlay */}
      <div className="absolute top-3 left-4 right-4 z-[400] flex justify-between items-center pointer-events-none">
        <div className="flex items-center gap-2 bg-gray-950/80 px-3 py-1.5 rounded-lg border border-cyan-500/30 backdrop-blur-md">
          <Navigation className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-cyan-300 uppercase">SPATIAL MAP & LIVE TRAJECTORY</span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="bg-gray-950/80 px-3 py-1 rounded-lg border border-gray-800 text-[11px] text-gray-300 backdrop-blur-md">
            GROUND RANGE: <strong className="text-cyan-400 font-mono-num">{distanceKm} km</strong>
          </div>

          <button
            onClick={toggleMapTile}
            title="Toggle Map Style (Dark/Satellite)"
            className="p-1.5 bg-gray-900/80 hover:bg-gray-800 border border-gray-700 text-cyan-400 rounded-lg backdrop-blur-md transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            onClick={handleRecenter}
            title="Recenter Map on Rocket"
            className="p-1.5 bg-gray-900/80 hover:bg-gray-800 border border-gray-700 text-emerald-400 rounded-lg backdrop-blur-md transition-colors cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" />
          </button>

          <button
            onClick={handleClearTrajectory}
            title="Clear Trajectory History"
            className="p-1.5 bg-gray-900/80 hover:bg-gray-800 border border-gray-700 text-amber-400 rounded-lg backdrop-blur-md transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Leaflet Map Mount Container */}
      <div ref={mapContainerRef} className="w-full h-full absolute inset-0 z-[100]"></div>
    </div>
  );
}
