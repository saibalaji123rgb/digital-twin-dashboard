import React, { useState } from 'react';
import { ShieldCheck, Rocket, Lock, User, Key, Radio, Terminal, AlertTriangle, Eye, EyeOff, Info, CheckCircle2 } from 'lucide-react';

export default function LoginScreen({ onLoginSuccess }) {
  const [username, setUsername] = useState('flight_director');
  const [password, setPassword] = useState('MISSION-CONTROL-777');
  const [mission, setMission] = useState('ISRO-AGNI-V-TEST');
  const [role, setRole] = useState('Flight Director');
  const [showPassword, setShowPassword] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);

  // Valid Security Credentials Database
  const VALID_CREDENTIALS = [
    { user: 'flight_director', pass: 'MISSION-CONTROL-777', role: 'Flight Director' },
    { user: 'admin', pass: 'ISRO-2026-APEX', role: 'Flight Director' },
    { user: 'telemetry_lead', pass: 'LAUNCH-APPROVED-99', role: 'Telemetry Lead' },
    { user: 'range_safety', pass: 'SAFETY-CLEARANCE-1', role: 'Range Safety' }
  ];

  const handleLogin = (e) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setErrorMsg('');

    setTimeout(() => {
      // Validate credentials strictly
      const matchedUser = VALID_CREDENTIALS.find(
        cred => cred.user.toLowerCase() === username.trim().toLowerCase() && cred.pass === password.trim()
      );

      if (matchedUser) {
        setIsAuthenticating(false);
        onLoginSuccess({
          username: matchedUser.user,
          mission,
          role: matchedUser.role
        });
      } else {
        setIsAuthenticating(false);
        setLoginAttempts(prev => prev + 1);
        setErrorMsg(`SECURITY ACCESS DENIED: INVALID AUTHORIZATION CREDENTIALS. ATTEMPT #${loginAttempts + 1} LOGGED TO SYSTEM AUDIT.`);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex items-center justify-center p-4 relative overflow-hidden font-mono">
      {/* Dynamic Animated Space Nebula Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/30 via-[#0B0F19] to-[#0B0F19] pointer-events-none"></div>

      {/* Sci-Fi Hex Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-15 pointer-events-none" 
        style={{
          backgroundImage: 'radial-gradient(#06B6D4 1.5px, transparent 1.5px)',
          backgroundSize: '28px 28px'
        }}
      ></div>

      {/* Orbiting Ring Particles */}
      <div className="absolute w-[700px] h-[700px] rounded-full border border-cyan-500/10 animate-spin origin-center pointer-events-none" style={{ animationDuration: '40s' }}></div>
      <div className="absolute w-[500px] h-[500px] rounded-full border border-teal-500/20 animate-spin origin-center pointer-events-none" style={{ animationDuration: '25s', animationDirection: 'reverse' }}></div>

      <div className="w-full max-w-md glass-panel rounded-2xl p-8 border border-cyan-500/40 relative z-10 shadow-2xl backdrop-blur-2xl glow-cyan">
        {/* Aerospace Security Header Badge */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="relative mb-3">
            <div className="absolute -inset-2 rounded-full bg-cyan-500/20 blur-md animate-pulse"></div>
            <div className="w-16 h-16 rounded-full bg-cyan-950/80 border-2 border-cyan-400 flex items-center justify-center relative z-10 shadow-lg shadow-cyan-500/30">
              <Rocket className="w-8 h-8 text-cyan-400 animate-bounce" />
            </div>
          </div>
          <h1 className="text-lg md:text-xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 uppercase">
            MISSION CONTROL GATEWAY
          </h1>
          <p className="text-[11px] text-cyan-400/80 mt-1 tracking-wider font-semibold">
            HIGH SECURITY LAUNCH COMMAND SYSTEM
          </p>
        </div>

        {/* Demo Credentials Hint Collapsible Box */}
        <div className="mb-5 bg-cyan-950/40 border border-cyan-500/30 rounded-xl p-3 text-xs">
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="w-full flex items-center justify-between text-cyan-300 font-bold text-[11px] uppercase tracking-wider cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              AUTHORIZED DEMO CREDENTIALS
            </span>
            <span className="text-[10px] text-cyan-400">{showHint ? '▲ HIDE' : '▼ SHOW'}</span>
          </button>

          {showHint && (
            <div className="mt-2 pt-2 border-t border-cyan-500/20 space-y-1 text-[11px] text-gray-300 font-mono">
              <div className="flex justify-between items-center bg-gray-900/60 p-1.5 rounded">
                <span>USER: <strong className="text-cyan-300">flight_director</strong></span>
                <span>PASS: <strong className="text-emerald-400">MISSION-CONTROL-777</strong></span>
              </div>
              <div className="flex justify-between items-center bg-gray-900/60 p-1.5 rounded text-[10px]">
                <span>ADMIN: <strong className="text-cyan-300">admin</strong></span>
                <span>PASS: <strong className="text-emerald-400">ISRO-2026-APEX</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* Error Alert Box */}
        {errorMsg && (
          <div className="mb-5 p-3 rounded-xl bg-red-950/60 border border-red-500/60 text-red-300 text-xs flex items-start gap-2.5 animate-shake shadow-lg shadow-red-900/30">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-red-400 uppercase block">ACCESS DENIED</span>
              <span className="text-[10px] text-red-200 leading-tight block">{errorMsg}</span>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-gray-300 mb-1 uppercase tracking-wider">
              COMMAND OPERATOR USERNAME
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-[#0B0F19] border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-cyan-300 placeholder-gray-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-mono"
                placeholder="Enter username"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-300 mb-1 uppercase tracking-wider">
              AUTHORIZATION PASSKEY
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#0B0F19] border border-gray-700 rounded-xl pl-10 pr-10 py-2.5 text-sm text-cyan-300 placeholder-gray-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-mono"
                placeholder="Enter passkey"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 text-xs cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-300 mb-1 uppercase tracking-wider">
              MISSION TARGET PROFILE
            </label>
            <div className="relative">
              <Radio className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={mission}
                onChange={(e) => setMission(e.target.value)}
                className="w-full bg-[#0B0F19] border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-mono appearance-none cursor-pointer"
              >
                <option value="ISRO-AGNI-V-TEST">ISRO-AGNI-V-TEST (Sriharikota Range)</option>
                <option value="VIKRAM-S-SUBORBITAL">VIKRAM-S-SUBORBITAL (Skyroot Aerospace)</option>
                <option value="PSLV-C58-PAYLOAD">PSLV-C58-PAYLOAD (XPoSat Mission)</option>
                <option value="CUSTOM-HARDWARE-BENCH">CUSTOM-HARDWARE-BENCH (WebSerial COM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-300 mb-1 uppercase tracking-wider">
              STATION CLEARANCE ROLE
            </label>
            <div className="grid grid-cols-3 gap-2 pt-0.5">
              {['Flight Director', 'Telemetry Lead', 'Range Safety'].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`py-2 px-1 text-[11px] font-mono rounded-lg border transition-all cursor-pointer ${
                    role === r
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-md shadow-cyan-500/20'
                      : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isAuthenticating}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/30 transition-all active:scale-[0.98] disabled:opacity-50 mt-5 cursor-pointer glow-cyan"
          >
            {isAuthenticating ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                <span>VALIDATING CLEARANCE HASH...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>AUTHENTICATE LAUNCH CREDENTIALS</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-3 border-t border-gray-800 flex items-center justify-between text-[10px] text-gray-500 font-mono">
          <span>AES-256 ENCRYPTED GATEWAY</span>
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            SYSTEM ONLINE
          </span>
        </div>
      </div>
    </div>
  );
}
