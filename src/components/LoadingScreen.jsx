import React, { useEffect, useState } from 'react';
import { Radio, Cpu, MapPin, Orbit, CheckCircle2, ShieldCheck, Terminal, Zap, Activity } from 'lucide-react';

const DIAGNOSTIC_STEPS = [
  { label: 'LoRa Transceiver Handshake', sub: '868 MHz / 915 MHz RF Link Calibration', icon: Radio, code: 'RF-868-OK' },
  { label: '3D Digital Twin Engine', sub: 'Three.js Shader & Mesh Quaternion Sync', icon: Orbit, code: 'GPU-3D-READY' },
  { label: 'Leaflet GIS Mapping Engine', sub: 'CartoDB / Esri Satellite Layer Handshake', icon: MapPin, code: 'GIS-SHAR-LOADED' },
  { label: 'Web Serial COM Telemetry Parser', sub: 'CSV Baud Rate & Packet Buffer Allocation', icon: Cpu, code: 'COM-SERIAL-READY' }
];

const TERMINAL_LOGS = [
  "[SYS_INIT] Bootstrapping Aerospace Telemetry Core v2.4...",
  "[SYS_RF] Scanning 868.10 MHz LoRa frequency channel...",
  "[SYS_RF] RSSI noise floor evaluated at -112 dBm. Signal nominal.",
  "[SYS_GPU] Allocating Three.js WebGL canvas context...",
  "[SYS_GPU] Compiling custom Earth atmosphere shader & thrust particle buffer...",
  "[SYS_GIS] Requesting WGS84 ellipsoid coordinates for Sriharikota launch pad...",
  "[SYS_GIS] Trajectory polyline buffer initialized with 1000 node depth...",
  "[SYS_COM] Binding Web Serial API listener loop on navigator.serial...",
  "[SYS_READY] Launch Mission Control Dashboard standing by."
];

export default function LoadingScreen({ onLoadingComplete }) {
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    let currentProgress = 0;
    let logIndex = 0;

    const interval = setInterval(() => {
      currentProgress += 3.5;
      const roundedProg = Math.min(100, Math.floor(currentProgress));
      setProgress(roundedProg);

      // Append terminal logs as progress advances
      if (roundedProg % 10 === 0 && logIndex < TERMINAL_LOGS.length) {
        setLogs(prev => [...prev.slice(-5), TERMINAL_LOGS[logIndex]]);
        logIndex++;
      }

      if (roundedProg >= 25 && activeStep === 0) {
        setCompletedSteps(prev => [...prev, 0]);
        setActiveStep(1);
      } else if (roundedProg >= 50 && activeStep === 1) {
        setCompletedSteps(prev => [...prev, 1]);
        setActiveStep(2);
      } else if (roundedProg >= 75 && activeStep === 2) {
        setCompletedSteps(prev => [...prev, 2]);
        setActiveStep(3);
      } else if (roundedProg >= 100) {
        setCompletedSteps([0, 1, 2, 3]);
        clearInterval(interval);
        setTimeout(() => {
          onLoadingComplete();
        }, 150);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [onLoadingComplete]);

  return (
    <div className="fixed inset-0 bg-[#0B0F19] text-gray-100 flex flex-col items-center justify-center p-6 z-50 overflow-hidden font-mono">
      {/* Dynamic Animated Orbit & Radar Sweep Grid Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-950/40 via-[#0B0F19] to-[#0B0F19] pointer-events-none"></div>

      {/* Sci-Fi Ring Particles */}
      <div className="absolute w-[600px] h-[600px] rounded-full border border-cyan-500/20 animate-ping opacity-25 pointer-events-none"></div>
      <div className="absolute w-[450px] h-[450px] rounded-full border border-teal-500/30 animate-pulse pointer-events-none"></div>

      {/* Main Sci-Fi HUD Radar visualizer */}
      <div className="relative w-56 h-56 mb-6 flex items-center justify-center">
        {/* Outer Circular Degree Ring */}
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/30 bg-gray-950/40 backdrop-blur-lg flex items-center justify-center shadow-2xl shadow-cyan-500/20">
          <div className="w-4/5 h-4/5 rounded-full border border-cyan-500/20"></div>
          <div className="w-3/5 h-3/5 rounded-full border border-cyan-500/40"></div>
          <div className="w-2/5 h-2/5 rounded-full border border-cyan-500/60"></div>
          
          {/* Radar Line Sweep */}
          <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-cyan-400 opacity-70 animate-radar origin-center glow-cyan"></div>

          {/* Crosshair HUD axes */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-full h-[1px] bg-cyan-500/30"></div>
            <div className="h-full w-[1px] bg-cyan-500/30 absolute"></div>
          </div>
        </div>

        {/* Orbiting Satellite Reticle */}
        <div className="relative z-10 w-20 h-20 rounded-full bg-cyan-950/80 border-2 border-cyan-400 flex items-center justify-center glow-cyan animate-pulse">
          <Orbit className="w-10 h-10 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
        </div>
      </div>

      {/* Header Title */}
      <div className="text-center mb-6 z-10">
        <h2 className="text-lg md:text-xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400 uppercase">
          INITIALIZING MISSION CONTROL ENGINE
        </h2>
        <p className="text-xs text-gray-400 mt-1 flex items-center justify-center gap-2">
          <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>ESTABLISHING HIGH-FREQUENCY REAL-TIME DATA PIPELINE</span>
        </p>
      </div>

      {/* Diagnostic Steps Grid */}
      <div className="w-full max-w-xl glass-panel rounded-2xl p-4 border border-cyan-500/30 mb-5 text-xs space-y-2 relative z-10 shadow-2xl backdrop-blur-xl">
        {DIAGNOSTIC_STEPS.map((step, idx) => {
          const IconComp = step.icon;
          const isDone = completedSteps.includes(idx);
          const isCurrent = activeStep === idx;

          return (
            <div
              key={idx}
              className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                isDone
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : isCurrent
                  ? 'bg-cyan-950/60 border-cyan-400 text-cyan-300 animate-pulse glow-cyan'
                  : 'bg-gray-900/40 border-gray-800 text-gray-600 opacity-40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg border ${
                  isDone ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400'
                }`}>
                  <IconComp className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold uppercase tracking-wider">{step.label}</div>
                  <div className="text-[10px] text-gray-400">{step.sub}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono font-bold bg-black/50 px-2 py-0.5 rounded border border-gray-800">
                  {step.code}
                </span>
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : isCurrent ? (
                  <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span className="text-[9px] text-gray-600">WAIT</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sci-Fi Matrix Terminal Logs Window */}
      <div className="w-full max-w-xl bg-black/80 border border-gray-800 rounded-xl p-3 mb-5 text-[10px] text-cyan-400/90 font-mono h-20 overflow-hidden relative z-10 shadow-inner">
        <div className="flex items-center justify-between border-b border-gray-800 pb-1 mb-1 text-[9px] text-gray-500 uppercase">
          <span className="flex items-center gap-1">
            <Terminal className="w-3 h-3 text-cyan-400" />
            DIAGNOSTIC TELEMETRY LOG STREAM
          </span>
          <span>LIVE</span>
        </div>
        <div className="space-y-0.5 overflow-hidden">
          {logs.map((log, i) => (
            <div key={i} className="truncate text-teal-300">
              {log}
            </div>
          ))}
        </div>
      </div>

      {/* Progress Bar & Percentage */}
      <div className="w-full max-w-xl space-y-2 relative z-10">
        <div className="flex justify-between text-xs font-bold text-cyan-300">
          <span className="tracking-wider">SYSTEM READY STATE</span>
          <span className="font-mono-num font-bold text-emerald-400 text-sm">{progress}%</span>
        </div>
        <div className="w-full h-3.5 bg-gray-950 rounded-full overflow-hidden border border-cyan-500/40 p-0.5 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 rounded-full transition-all duration-100 glow-cyan"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}
