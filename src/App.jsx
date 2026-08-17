import React, { useState, useEffect } from 'react';
import LoginScreen from './components/LoginScreen';
import LoadingScreen from './components/LoadingScreen';
import Header from './components/Header';
import TelemetryOverview from './components/TelemetryOverview';
import DigitalTwin3D from './components/DigitalTwin3D';
import SpatialMap from './components/SpatialMap';
import OrientationHealth from './components/OrientationHealth';
import AnalyticsAndLogs from './components/AnalyticsAndLogs';
import { telemetryService, INITIAL_TELEMETRY } from './services/TelemetryService';

export default function App() {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    user: null
  });

  const [isLoading, setIsLoading] = useState(false);
  const [telemetry, setTelemetry] = useState(INITIAL_TELEMETRY);

  // Subscribe to live telemetry updates
  useEffect(() => {
    const unsubscribe = telemetryService.subscribe((data) => {
      setTelemetry({ ...data });
    });
    return () => unsubscribe();
  }, []);

  const handleLoginSuccess = (userData) => {
    setAuthState({
      isAuthenticated: true,
      user: userData
    });
    setIsLoading(true);
  };

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  const handleLogout = () => {
    setAuthState({
      isAuthenticated: false,
      user: null
    });
    setIsLoading(false);
  };

  // 1. Show Security Login Screen if not authenticated
  if (!authState.isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // 2. Show Aerospace Loading Screen during boot initialization
  if (isLoading) {
    return <LoadingScreen onLoadingComplete={handleLoadingComplete} />;
  }

  // 3. Render Main Mission Control Dashboard
  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top Header System Bar */}
      <Header user={authState.user} onLogout={handleLogout} />

      {/* Main Grid Layout Container */}
      <main className="flex-1 p-3 flex flex-col gap-3 overflow-x-hidden">
        {/* Upper Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* Left Panel: Telemetry Overview (3 cols) */}
          <section className="lg:col-span-3 h-full">
            <TelemetryOverview telemetry={telemetry} />
          </section>

          {/* Center Column: 3D Digital Twin + Spatial Map (6 cols) */}
          <section className="lg:col-span-6 flex flex-col gap-3">
            {/* 3D Digital Twin Render */}
            <div className="h-[380px] w-full">
              <DigitalTwin3D telemetry={telemetry} />
            </div>

            {/* Spatial Map & Trajectory Render */}
            <div className="h-[340px] w-full">
              <SpatialMap telemetry={telemetry} />
            </div>
          </section>

          {/* Right Panel: Orientation & Subsystem Health (3 cols) */}
          <section className="lg:col-span-3 h-full">
            <OrientationHealth telemetry={telemetry} />
          </section>
        </div>

        {/* Lower Section: Analytics Charts & Telemetry Log Table */}
        <section className="w-full">
          <AnalyticsAndLogs telemetry={telemetry} />
        </section>
      </main>

      {/* Footer System Status Bar */}
      <footer className="bg-[#111827] border-t border-gray-800 px-4 py-1.5 flex justify-between items-center text-[10px] font-mono text-gray-500">
        <div className="flex items-center gap-3">
          <span className="text-cyan-400 font-bold">DT-ROCKET MISSION CONTROL v2.4.0</span>
          <span>•</span>
          <span>FRAMEWORK: REACT + THREE.JS + LEAFLET + WEB SERIAL</span>
        </div>
        <div className="flex items-center gap-4">
          <span>PACKET BUFFER: 100 SLOTS</span>
          <span>LATENCY: &lt;10ms</span>
          <span className="text-emerald-400 font-bold">SYSTEM STATUS: NOMINAL</span>
        </div>
      </footer>
    </div>
  );
}
