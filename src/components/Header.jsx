import React, { useState, useEffect } from 'react';
import { Rocket, Radio, Signal, Cpu, Play, Pause, LogOut, Settings, RefreshCw, Zap } from 'lucide-react';
import { telemetryService } from '../services/TelemetryService';

export default function Header({ user, onLogout }) {
  const [status, setStatus] = useState({
    isConnected: false,
    isSimulating: true,
    baudRate: 9600,
    rssi: -97,
    snr: 1.25
  });

  const [missionClock, setMissionClock] = useState('00:00:00');
  const [showSerialModal, setShowSerialModal] = useState(false);
  const [selectedBaud, setSelectedBaud] = useState(9600);
  const [connectError, setConnectError] = useState('');

  // Subscribe to status updates from TelemetryService
  useEffect(() => {
    const unsubscribe = telemetryService.subscribeStatus((newStatus) => {
      setStatus(newStatus);
    });

    // Mission clock tick
    const clockInterval = setInterval(() => {
      if (telemetryService.currentData) {
        const secs = telemetryService.currentData.flightTimeSec || 0;
        const hrs = String(Math.floor(secs / 3600)).padStart(2, '0');
        const mins = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
        const s = String(secs % 60).padStart(2, '0');
        setMissionClock(`${hrs}:${mins}:${s}`);
      }
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(clockInterval);
    };
  }, []);

  const handleToggleSimulation = () => {
    telemetryService.toggleSimulation(!status.isSimulating);
  };

  const handleConnectSerial = async () => {
    setConnectError('');
    try {
      telemetryService.setBaudRate(selectedBaud);
      await telemetryService.connectSerial();
      setShowSerialModal(false);
    } catch (err) {
      setConnectError(err.message || 'Failed to open COM Port.');
    }
  };

  const handleDisconnectSerial = async () => {
    await telemetryService.disconnectSerial();
    telemetryService.toggleSimulation(true);
  };

  const handleResetData = () => {
    telemetryService.resetFlightData();
  };

  return (
    <header className="bg-[#111827] border-b border-gray-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-40 backdrop-blur-lg">
      {/* System Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center glow-cyan flex-shrink-0">
          <Rocket className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-sm md:text-base font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400 font-mono">
            DIGITAL TWIN-ENABLED ROCKET TELEMETRY AND MISSION CONTROL SYSTEM
          </h1>
          <div className="flex items-center gap-3 text-[11px] text-gray-400 font-mono">
            <span>MISSION: <strong className="text-cyan-300">{user?.mission || 'ISRO-AGNI-V-TEST'}</strong></span>
            <span>•</span>
            <span>OPERATOR: <strong className="text-gray-200">{user?.username || 'Flight Director'}</strong></span>
          </div>
        </div>
      </div>

      {/* Center Controls & Indicators */}
      <div className="flex items-center flex-wrap gap-4 font-mono">
        {/* Mission Clock */}
        <div className="bg-[#0B0F19] border border-gray-800 rounded-lg px-3 py-1 flex items-center gap-2">
          <span className="text-[10px] text-gray-400 uppercase tracking-widest">MISSION TIMER</span>
          <span className="text-base font-bold text-cyan-400 font-mono-num">{missionClock}</span>
        </div>

        {/* LoRa Connection Status */}
        <div className={`border rounded-lg px-3 py-1 flex items-center gap-2 text-xs transition-colors ${
          status.isConnected
            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
            : status.isSimulating
            ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
            : 'bg-amber-500/10 border-amber-500/40 text-amber-400'
        }`}>
          <Radio className={`w-4 h-4 ${status.isConnected || status.isSimulating ? 'animate-pulse' : ''}`} />
          <div className="flex flex-col">
            <span className="text-[9px] text-gray-400 uppercase">LoRa CONNECTION</span>
            <span className="font-bold">
              {status.isConnected ? 'ONLINE (COM PORT)' : status.isSimulating ? 'SIMULATION MODE' : 'SEARCHING...'}
            </span>
          </div>
        </div>

        {/* RSSI & SNR Stats */}
        <div className="bg-[#0B0F19] border border-gray-800 rounded-lg px-3 py-1 flex items-center gap-3 text-xs">
          <Signal className="w-4 h-4 text-emerald-400" />
          <div className="flex gap-3">
            <div>
              <span className="text-[9px] text-gray-400 block">RSSI</span>
              <span className="font-mono-num font-bold text-emerald-400">{status.rssi} dBm</span>
            </div>
            <div className="border-l border-gray-800 pl-3">
              <span className="text-[9px] text-gray-400 block">SNR</span>
              <span className="font-mono-num font-bold text-cyan-400">{status.snr} dB</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Action Buttons */}
      <div className="flex items-center gap-2 font-mono">
        {/* Reset Data Button */}
        <button
          onClick={handleResetData}
          title="Reset Flight Telemetry"
          className="p-2 bg-gray-800/60 hover:bg-gray-700 border border-gray-700 text-gray-300 hover:text-white rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Simulation Toggle Switch */}
        <button
          onClick={handleToggleSimulation}
          className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            status.isSimulating
              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 glow-cyan'
              : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>SIMULATION: {status.isSimulating ? 'ON' : 'OFF'}</span>
        </button>

        {/* Connect Serial COM Button */}
        {status.isConnected ? (
          <button
            onClick={handleDisconnectSerial}
            className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500 text-red-400 text-xs font-bold flex items-center gap-2 hover:bg-red-500/30 transition-colors cursor-pointer"
          >
            <Cpu className="w-4 h-4" />
            <span>DISCONNECT COM</span>
          </button>
        ) : (
          <button
            onClick={() => setShowSerialModal(true)}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500 text-emerald-400 text-xs font-bold flex items-center gap-2 hover:bg-emerald-500/30 transition-colors glow-emerald cursor-pointer"
          >
            <Cpu className="w-4 h-4" />
            <span>CONNECT COM PORT</span>
          </button>
        )}

        {/* Logout */}
        <button
          onClick={onLogout}
          title="Security Logout"
          className="p-2 bg-red-950/30 hover:bg-red-900/50 border border-red-800/50 text-red-400 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* Serial Connection Settings Modal */}
      {showSerialModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-cyan-500/40 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2 text-cyan-400 font-mono font-bold">
                <Cpu className="w-5 h-5" />
                <span>WEB SERIAL COM PORT CONFIGURATION</span>
              </div>
              <button
                onClick={() => setShowSerialModal(false)}
                className="text-gray-400 hover:text-white font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {connectError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-mono rounded-lg">
                {connectError}
              </div>
            )}

            <div className="space-y-4 font-mono">
              <div>
                <label className="block text-xs text-gray-400 mb-1">BAUD RATE SELECTOR</label>
                <select
                  value={selectedBaud}
                  onChange={(e) => setSelectedBaud(Number(e.target.value))}
                  className="w-full bg-[#0B0F19] border border-gray-700 rounded-lg p-2 text-sm text-cyan-300 focus:outline-none focus:border-cyan-500"
                >
                  <option value={9600}>9600 Baud (Standard LoRa module)</option>
                  <option value={57600}>57600 Baud</option>
                  <option value={115200}>115200 Baud (High Speed Telemetry)</option>
                </select>
              </div>

              <div className="bg-gray-900/60 p-3 rounded-lg border border-gray-800 text-[11px] text-gray-400 space-y-1">
                <p className="text-cyan-400 font-bold">EXPECTED SERIAL PACKET FORMAT (CSV):</p>
                <p className="bg-black/50 p-1.5 rounded font-mono text-[10px] text-emerald-400 overflow-x-auto">
                  PacketID,Lat,Lon,Roll,Pitch,Yaw,Temp,Press,Alt,Vib,Sats
                </p>
                <p>Example: 249,13.261028,80.022861,-20.11,-10.50,5.00,30.10,1001.13,1253.60,0,8</p>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  onClick={() => setShowSerialModal(false)}
                  className="w-1/2 py-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-800 text-xs font-bold"
                >
                  CANCEL
                </button>
                <button
                  onClick={handleConnectSerial}
                  className="w-1/2 py-2 rounded-lg bg-cyan-500 text-black hover:bg-cyan-400 font-bold text-xs glow-cyan transition-colors"
                >
                  REQUEST SERIAL PORT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
