import React, { useEffect, useRef } from 'react';
import { ShieldCheck, Compass } from 'lucide-react';

export default function OrientationHealth({ telemetry }) {
  const canvasRef = useRef(null);

  // Render 3D Wireframe Gimbal Vector Visualizer on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const radius = 45;

    const renderGimbal = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw Outer Pitch Ring (Cyan)
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw Roll Ring (Teal)
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.75, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Calculate Attitude Vector Line based on Roll, Pitch, Yaw
      const rollRad = ((telemetry?.roll || 0) * Math.PI) / 180;
      const pitchRad = (((telemetry?.pitch || 90) - 90) * Math.PI) / 180;

      const vecX = cx + Math.sin(rollRad) * radius * 0.8;
      const vecY = cy - Math.cos(pitchRad) * radius * 0.8;

      // Draw Center Pitch Line Axis
      ctx.beginPath();
      ctx.moveTo(cx - 35, cy);
      ctx.lineTo(cx + 35, cy);
      ctx.strokeStyle = 'rgba(107, 114, 128, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.moveTo(cx, cy - 35);
      ctx.lineTo(cx, cy + 35);
      ctx.strokeStyle = 'rgba(107, 114, 128, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Active Rocket Attitude Vector Line
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(vecX, vecY);
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Vector Tip Marker
      ctx.beginPath();
      ctx.arc(vecX, vecY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#10B981';
      ctx.fill();

      // Center Core Dot
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#06B6D4';
      ctx.fill();
    };

    renderGimbal();
  }, [telemetry]);

  const healthItems = [
    { name: 'Avionics', status: telemetry.health?.avionics || 'NOMINAL' },
    { name: 'Sensors', status: telemetry.health?.sensors || 'NOMINAL' },
    { name: 'LoRa Transceiver', status: telemetry.health?.lora || 'NOMINAL' },
    { name: 'Power System', status: telemetry.health?.power || 'NOMINAL' },
    { name: 'Propulsion', status: telemetry.health?.propulsion || 'NOMINAL' }
  ];

  return (
    <div className="flex flex-col gap-3 font-mono h-full">
      {/* 3D Orientation Vector Section */}
      <div className="glass-panel rounded-xl p-3 border border-cyan-500/30">
        <div className="text-[10px] font-bold tracking-wider text-cyan-400 uppercase border-b border-gray-800 pb-1 mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            ORIENTATION (DEG)
          </span>
          <span className="text-[9px] text-gray-500">2D GIMBAL</span>
        </div>

        <div className="flex items-center justify-around">
          {/* Canvas Gimbal */}
          <canvas ref={canvasRef} width={100} height={100} className="w-24 h-24"></canvas>

          {/* Numerical Readouts */}
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-gray-400 font-bold">ROLL:</span>
              <span className="text-cyan-400 font-bold font-mono-num">
                {telemetry.roll > 0 ? `+${telemetry.roll.toFixed(1)}` : telemetry.roll.toFixed(1)}°
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-gray-400 font-bold">PITCH:</span>
              <span className="text-teal-400 font-bold font-mono-num">
                {telemetry.pitch > 0 ? `+${telemetry.pitch.toFixed(1)}` : telemetry.pitch.toFixed(1)}°
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-gray-400 font-bold">YAW:</span>
              <span className="text-indigo-400 font-bold font-mono-num">
                {telemetry.yaw > 0 ? `+${telemetry.yaw.toFixed(1)}` : telemetry.yaw.toFixed(1)}°
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subsystem Health Status Checklist */}
      <div className="glass-panel rounded-xl p-3 border border-cyan-500/30 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[10px] font-bold tracking-wider text-cyan-400 uppercase border-b border-gray-800 pb-1 mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              SYSTEM HEALTH
            </span>
            <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">
              ALL NOMINAL
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            {healthItems.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-gray-900/50 px-2.5 py-1.5 rounded border border-gray-800/80">
                <span className="text-gray-300">{item.name}</span>
                <span className={`flex items-center gap-1 font-bold text-[11px] ${
                  item.status === 'NOMINAL' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${item.status === 'NOMINAL' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts Tracker */}
        <div className="mt-3 pt-2 border-t border-gray-800">
          <div className="text-[10px] text-gray-400 font-bold mb-1.5 uppercase tracking-wider">
            ALERTS TRACKER
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="bg-red-500/10 border border-red-500/30 p-1.5 rounded">
              <span className="text-lg font-extrabold text-red-400 font-mono-num block">
                {telemetry.alerts?.critical || 0}
              </span>
              <span className="text-[9px] text-red-400 font-bold uppercase">CRITICAL</span>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 p-1.5 rounded">
              <span className="text-lg font-extrabold text-amber-400 font-mono-num block">
                {telemetry.alerts?.warning || 0}
              </span>
              <span className="text-[9px] text-amber-400 font-bold uppercase">WARNING</span>
            </div>

            <div className="bg-emerald-500/10 border border-emerald-500/30 p-1.5 rounded">
              <span className="text-lg font-extrabold text-emerald-400 font-mono-num block">
                {telemetry.alerts?.normal || 5}
              </span>
              <span className="text-[9px] text-emerald-400 font-bold uppercase">NORMAL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
