import React from 'react';
import { Play, Flame, ShieldAlert, Zap, Compass, Wind, Anchor, CheckCircle2 } from 'lucide-react';

export default function StageProgressionBar({ telemetry }) {
  const stages = [
    { id: 'PRE-LAUNCH', label: 'PRE-LAUNCH', icon: Play, targetAlt: 0 },
    { id: 'STAGE 1 BOOST', label: 'STAGE 1 BOOST', icon: Flame, targetAlt: 35000 },
    { id: 'STAGE SEPARATION', label: 'STAGE SEP', icon: ShieldAlert, targetAlt: 45000 },
    { id: 'STAGE 2 COAST', label: 'STAGE 2 COAST', icon: Zap, targetAlt: 85000 },
    { id: 'APOGEE', label: 'APOGEE', icon: Compass, targetAlt: 124000 },
    { id: 'DROGUE CHUTE', label: 'DROGUE CHUTE', icon: Wind, targetAlt: 10000 },
    { id: 'MAIN CHUTE LANDING', label: 'MAIN CHUTE', icon: Anchor, targetAlt: 1500 },
    { id: 'TOUCHDOWN / LANDED', label: 'TOUCHDOWN', icon: CheckCircle2, targetAlt: 0 }
  ];

  // Determine current active stage index
  const currentStatus = telemetry.flightStatus || 'PRE-LAUNCH';
  let activeIndex = stages.findIndex(s => s.id === currentStatus);
  if (activeIndex === -1) {
    if (currentStatus.includes('BOOST') || currentStatus === 'ASCENT') activeIndex = 1;
    else if (currentStatus.includes('SEP')) activeIndex = 2;
    else if (currentStatus.includes('COAST')) activeIndex = 3;
    else if (currentStatus.includes('APOGEE')) activeIndex = 4;
    else if (currentStatus.includes('DROGUE')) activeIndex = 5;
    else if (currentStatus.includes('CHUTE') || currentStatus.includes('DESCENT')) activeIndex = 6;
    else if (currentStatus.includes('TOUCHDOWN') || currentStatus.includes('LANDED')) activeIndex = 7;
    else activeIndex = 0;
  }

  // Calculate overall timeline progress percentage (0 - 100%)
  const progressPercent = Math.min(100, Math.max(0, (activeIndex / (stages.length - 1)) * 100));

  return (
    <div className="w-full glass-panel rounded-2xl p-3.5 border border-cyan-500/30 font-mono shadow-2xl">
      {/* Top Bar Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></div>
          <span className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">
            MISSION FLIGHT PROGRESSION & STAGING TIMELINE
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            STAGE {telemetry.stage || 1} ACTIVE
          </span>
        </div>

        {/* Flight Physics Telemetry Badges */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 bg-gray-900/90 px-2.5 py-1 rounded-lg border border-gray-800">
            <span className="text-[9px] text-gray-400">SPEED (MACH):</span>
            <span className="font-extrabold text-cyan-400 font-mono-num">
              M {(telemetry.machNumber || (telemetry.speed / 343)).toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-gray-900/90 px-2.5 py-1 rounded-lg border border-gray-800">
            <span className="text-[9px] text-gray-400">G-LOAD:</span>
            <span className={`font-extrabold font-mono-num ${
              (telemetry.gForce || 1) > 4 ? 'text-red-400 animate-pulse' : 'text-emerald-400'
            }`}>
              {(telemetry.gForce || 1.0).toFixed(1)} G
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-gray-900/90 px-2.5 py-1 rounded-lg border border-gray-800">
            <span className="text-[9px] text-gray-400">BOOSTER:</span>
            <span className={`font-extrabold text-[10px] ${
              telemetry.boosterSeparated ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {telemetry.boosterSeparated ? 'DETACHED (SEP)' : 'ATTACHED'}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Stage Timeline Steps */}
      <div className="relative pt-2 pb-1">
        {/* Background Rail Line */}
        <div className="absolute top-1/2 left-4 right-4 h-1.5 bg-gray-900 rounded-full -translate-y-1/2 z-0"></div>

        {/* Filled Glowing Progress Rail */}
        <div
          className="absolute top-1/2 left-4 h-1.5 bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 rounded-full -translate-y-1/2 z-0 transition-all duration-700 ease-out glow-cyan"
          style={{ width: `calc(${progressPercent}% - 32px)` }}
        ></div>

        {/* Stage Nodes Grid */}
        <div className="relative z-10 flex justify-between items-center px-2">
          {stages.map((st, idx) => {
            const Icon = st.icon;
            const isPassed = idx < activeIndex;
            const isActive = idx === activeIndex;

            return (
              <div key={st.id} className="flex flex-col items-center group cursor-pointer">
                {/* Node Circle */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 border ${
                    isActive
                      ? 'bg-cyan-500 text-black border-cyan-300 scale-125 glow-cyan ring-4 ring-cyan-500/20'
                      : isPassed
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                      : 'bg-gray-900 text-gray-600 border-gray-800'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'animate-bounce' : ''}`} />
                </div>

                {/* Node Label */}
                <span
                  className={`text-[9px] font-extrabold mt-2 uppercase tracking-tight text-center max-w-[70px] ${
                    isActive
                      ? 'text-cyan-300'
                      : isPassed
                      ? 'text-emerald-400 font-bold'
                      : 'text-gray-500'
                  }`}
                >
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
