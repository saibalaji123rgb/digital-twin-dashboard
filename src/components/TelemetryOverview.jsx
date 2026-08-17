import React from 'react';
import { Mountain, Gauge, Thermometer, Compass, Navigation, Zap, Satellite } from 'lucide-react';

export default function TelemetryOverview({ telemetry }) {
  // Pressure conversion: hPa -> kPa (1 hPa = 0.1 kPa)
  const pressureKpa = (telemetry.pressure / 10).toFixed(2);

  const cards = [
    {
      title: 'ALTITUDE',
      value: `${telemetry.altitude.toFixed(1)}`,
      unit: 'm',
      icon: Mountain,
      color: 'text-cyan-400',
      border: 'border-cyan-500/30',
      bgGlow: 'from-cyan-500/10 to-transparent',
      subText: `APOGEE EST: ${telemetry.apogeeEst?.toFixed(1) || 0} m`
    },
    {
      title: 'ATMOSPHERIC PRESSURE',
      value: `${pressureKpa}`,
      unit: 'kPa',
      icon: Gauge,
      color: 'text-teal-400',
      border: 'border-teal-500/30',
      bgGlow: 'from-teal-500/10 to-transparent',
      subText: `RAW: ${telemetry.pressure} hPa`
    },
    {
      title: 'AVIONICS TEMP',
      value: `${telemetry.temperature.toFixed(1)}`,
      unit: '°C',
      icon: Thermometer,
      color: 'text-amber-400',
      border: 'border-amber-500/30',
      bgGlow: 'from-amber-500/10 to-transparent',
      subText: 'THERMAL STATUS: NOMINAL'
    },
    {
      title: 'LATITUDE',
      value: `${telemetry.latitude.toFixed(6)}`,
      unit: '°N',
      icon: Compass,
      color: 'text-blue-400',
      border: 'border-blue-500/30',
      bgGlow: 'from-blue-500/10 to-transparent',
      subText: `GPS FIX: ${telemetry.satellites} SATS`
    },
    {
      title: 'LONGITUDE',
      value: `${telemetry.longitude.toFixed(6)}`,
      unit: '°E',
      icon: Navigation,
      color: 'text-indigo-400',
      border: 'border-indigo-500/30',
      bgGlow: 'from-indigo-500/10 to-transparent',
      subText: 'RANGE: SRIHARIKOTA (SHAR)'
    },
    {
      title: 'VELOCITY / SPEED',
      value: `${telemetry.speed.toFixed(1)}`,
      unit: 'm/s',
      icon: Zap,
      color: 'text-emerald-400',
      border: 'border-emerald-500/30',
      bgGlow: 'from-emerald-500/10 to-transparent',
      subText: `MAX VELOCITY: ${telemetry.maxSpeedEst?.toFixed(1) || 0} m/s`
    }
  ];

  return (
    <div className="flex flex-col gap-3 font-mono h-full">
      <div className="flex items-center justify-between border-b border-gray-800 pb-2">
        <h2 className="text-xs font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-2">
          <Satellite className="w-4 h-4 text-cyan-400" />
          TELEMETRY OVERVIEW
        </h2>
        <span className="text-[10px] text-gray-400 bg-gray-900 px-2 py-0.5 rounded border border-gray-800">
          LIVE • 10 Hz
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 overflow-y-auto pr-1">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`glass-panel-interactive rounded-xl p-3.5 border ${card.border} bg-gradient-to-r ${card.bgGlow} flex items-center justify-between relative overflow-hidden group`}
            >
              <div>
                <div className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase mb-1">
                  {card.title}
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-2xl font-extrabold font-mono-num ${card.color}`}>
                    {card.value}
                  </span>
                  <span className="text-xs text-gray-400 font-bold">{card.unit}</span>
                </div>
                <div className="text-[9px] text-gray-500 mt-1 font-mono">{card.subText}</div>
              </div>

              <div className={`p-2.5 rounded-xl bg-gray-900/60 border border-gray-800 ${card.color} group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
