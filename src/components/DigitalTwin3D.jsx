import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RotateCw, ArrowUpRight, Globe, Flame } from 'lucide-react';

export default function DigitalTwin3D({ telemetry }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rocketGroupRef = useRef(null);
  const earthGroupRef = useRef(null);
  const cloudsMeshRef = useRef(null);
  const flameParticlesRef = useRef(null);
  const engineLightRef = useRef(null);

  // Initialize Master Three.js 3D Aerospace Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x0b0f19, 0.012);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 3.5, 14);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting System
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.8);
    sunLight.position.set(25, 30, 20);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const atmosphereLight = new THREE.DirectionalLight(0x06b6d4, 1.8);
    atmosphereLight.position.set(-20, -10, -15);
    scene.add(atmosphereLight);

    const engineLight = new THREE.PointLight(0xffaa00, 4, 18);
    engineLight.position.set(0, -3.5, 0);
    scene.add(engineLight);
    engineLightRef.current = engineLight;

    // Deep Space Starfield Particles
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 1800;
    const starPositions = new Float32Array(starsCount * 3);
    const starColors = new Float32Array(starsCount * 3);

    for (let i = 0; i < starsCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 160;
      starPositions[i + 1] = (Math.random() - 0.5) * 160;
      starPositions[i + 2] = (Math.random() - 0.5) * 160;

      starColors[i] = 0.6 + Math.random() * 0.4;
      starColors[i + 1] = 0.8 + Math.random() * 0.2;
      starColors[i + 2] = 1.0;
    }
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starsGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ size: 0.3, vertexColors: true, transparent: true, opacity: 0.85 }));
    scene.add(starField);

    // Dynamic 3D Earth Globe & Atmospheric Shell
    const earthGroup = new THREE.Group();
    earthGroup.position.set(0, -17, 0);
    earthGroupRef.current = earthGroup;

    const earthGeo = new THREE.SphereGeometry(15, 64, 64);
    const earthMat = new THREE.MeshPhongMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.25, shininess: 40 });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const earthGridHelper = new THREE.GridHelper(32, 24, 0x06b6d4, 0x1f2937);
    earthGridHelper.position.y = 15;
    earthGroup.add(earthGridHelper);

    const cloudsGeo = new THREE.SphereGeometry(15.3, 64, 64);
    const cloudsMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending });
    const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
    earthGroup.add(cloudsMesh);
    cloudsMeshRef.current = cloudsMesh;

    const haloGeo = new THREE.SphereGeometry(16.2, 64, 64);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, side: THREE.BackSide, transparent: true, opacity: 0.15 });
    earthGroup.add(new THREE.Mesh(haloGeo, haloMat));
    scene.add(earthGroup);

    // Launch Pad Base
    const launchPadGeo = new THREE.CylinderGeometry(4, 5, 0.4, 32);
    const launchPadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.4 });
    const launchPadMesh = new THREE.Mesh(launchPadGeo, launchPadMat);
    launchPadMesh.position.set(0, -1.8, 0);
    scene.add(launchPadMesh);

    // High-Precision Procedural Rocket 3D Model
    const rocketGroup = new THREE.Group();
    rocketGroupRef.current = rocketGroup;

    // Body Cylinder
    const bodyGeo = new THREE.CylinderGeometry(0.75, 0.75, 5.2, 32);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.7, roughness: 0.2 });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 0;
    bodyMesh.castShadow = true;
    rocketGroup.add(bodyMesh);

    // Interstage Ring
    const interstageGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.5, 32);
    const interstageMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1 });
    const interstageMesh = new THREE.Mesh(interstageGeo, interstageMat);
    interstageMesh.position.y = 1.1;
    rocketGroup.add(interstageMesh);

    // Decal Stripe
    const stripeGeo = new THREE.CylinderGeometry(0.765, 0.765, 0.35, 32);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.5 });
    const stripeMesh = new THREE.Mesh(stripeGeo, stripeMat);
    stripeMesh.position.y = -0.8;
    rocketGroup.add(stripeMesh);

    // Nose Cone Payload Fairing
    const noseGeo = new THREE.ConeGeometry(0.75, 2.2, 32);
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.95, roughness: 0.1 });
    const noseMesh = new THREE.Mesh(noseGeo, noseMat);
    noseMesh.position.y = 3.7;
    noseMesh.castShadow = true;
    rocketGroup.add(noseMesh);

    // Sensor Needle Probe
    const probeGeo = new THREE.CylinderGeometry(0.04, 0.08, 0.8, 16);
    const probeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.8 });
    const probeMesh = new THREE.Mesh(probeGeo, probeMat);
    probeMesh.position.y = 5.1;
    rocketGroup.add(probeMesh);

    // Engine Exhaust Bell Nozzle
    const nozzleGeo = new THREE.CylinderGeometry(0.38, 0.65, 0.9, 32);
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.95, roughness: 0.1 });
    const nozzleMesh = new THREE.Mesh(nozzleGeo, nozzleMat);
    nozzleMesh.position.y = -3.0;
    rocketGroup.add(nozzleMesh);

    // 4 Trim Tab Fins
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(1.3, -1.3);
    finShape.lineTo(1.3, -2.4);
    finShape.lineTo(0, -1.9);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.08, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.02, bevelThickness: 0.02 });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.8, roughness: 0.2 });

    for (let i = 0; i < 4; i++) {
      const finMesh = new THREE.Mesh(finGeo, finMat);
      finMesh.rotation.y = (Math.PI / 2) * i;
      finMesh.position.y = -0.5;
      finMesh.castShadow = true;
      rocketGroup.add(finMesh);
    }

    // Engine Flame Thrust Particles
    const flameCount = 120;
    const flameGeo = new THREE.BufferGeometry();
    const flamePos = new Float32Array(flameCount * 3);
    const flameCols = new Float32Array(flameCount * 3);

    for (let i = 0; i < flameCount; i++) {
      flamePos[i * 3] = (Math.random() - 0.5) * 0.45;
      flamePos[i * 3 + 1] = -3.5 - Math.random() * 3.2;
      flamePos[i * 3 + 2] = (Math.random() - 0.5) * 0.45;

      flameCols[i * 3] = 1.0;
      flameCols[i * 3 + 1] = 0.4 + Math.random() * 0.6;
      flameCols[i * 3 + 2] = 0.05;
    }
    flameGeo.setAttribute('position', new THREE.BufferAttribute(flamePos, 3));
    flameGeo.setAttribute('color', new THREE.BufferAttribute(flameCols, 3));
    const flameParticles = new THREE.Points(flameGeo, new THREE.PointsMaterial({ size: 0.4, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending }));
    rocketGroup.add(flameParticles);
    flameParticlesRef.current = { flameGeo, flamePos, flameCount };

    scene.add(rocketGroup);

    // Animation Loop
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      starField.rotation.y += 0.0002;
      if (cloudsMeshRef.current) cloudsMeshRef.current.rotation.y += 0.0008;

      if (flameParticlesRef.current?.flamePos) {
        const pos = flameParticlesRef.current.flamePos;
        for (let i = 0; i < flameCount; i++) {
          pos[i * 3 + 1] -= 0.18 + Math.random() * 0.12;
          if (pos[i * 3 + 1] < -7) {
            pos[i * 3 + 1] = -3.5;
            pos[i * 3] = (Math.random() - 0.5) * 0.5;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
          }
        }
        flameParticlesRef.current.flameGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (container && renderer.domElement) container.removeChild(renderer.domElement);
    };
  }, []);

  // Update 3D Rocket Attitude & Earth Position matching Live Altitude
  useEffect(() => {
    if (!telemetry) return;

    if (rocketGroupRef.current) {
      const rollRad = THREE.MathUtils.degToRad(telemetry.roll || 0);
      const pitchRad = THREE.MathUtils.degToRad((telemetry.pitch || 90) - 90);
      const yawRad = THREE.MathUtils.degToRad(telemetry.yaw || 0);

      rocketGroupRef.current.rotation.z = THREE.MathUtils.lerp(rocketGroupRef.current.rotation.z, -rollRad, 0.15);
      rocketGroupRef.current.rotation.x = THREE.MathUtils.lerp(rocketGroupRef.current.rotation.x, pitchRad, 0.15);
      rocketGroupRef.current.rotation.y = THREE.MathUtils.lerp(rocketGroupRef.current.rotation.y, yawRad, 0.15);
    }

    const alt = telemetry.altitude || 0;
    if (earthGroupRef.current) {
      const targetEarthY = -17 - Math.min(32, alt / 700);
      earthGroupRef.current.position.y = THREE.MathUtils.lerp(earthGroupRef.current.position.y, targetEarthY, 0.08);
    }

    if (engineLightRef.current) {
      if (telemetry.flightStatus === 'PRE-LAUNCH' || telemetry.flightStatus?.includes('TOUCHDOWN')) {
        engineLightRef.current.intensity = 0.5;
      } else {
        engineLightRef.current.intensity = 4 + Math.random() * 1.5;
      }
    }
  }, [telemetry]);

  // Radial Arc Gauge Component
  const RadialGauge = ({ title, value, min, max, unit, color }) => {
    const clampedVal = Math.min(max, Math.max(min, value));
    const percentage = (clampedVal - min) / (max - min);

    return (
      <div className="flex flex-col items-center glass-panel rounded-xl px-3 py-2 border border-cyan-500/30 bg-gray-950/90 backdrop-blur-md w-28 shadow-xl">
        <span className="text-[10px] font-mono font-extrabold text-gray-300 uppercase tracking-widest mb-1.5 z-10">
          {title}
        </span>
        <div className="relative w-16 h-10 flex items-end justify-center">
          <svg className="w-16 h-16 -rotate-90 absolute top-0" viewBox="0 0 36 36">
            <path
              className="text-gray-800"
              strokeWidth="3.5"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831"
            />
            <path
              className={color}
              strokeWidth="3.8"
              strokeDasharray={`${percentage * 50}, 100`}
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831"
            />
          </svg>
          <div className="relative z-10 text-center pb-0.5">
            <span className={`text-xs font-extrabold font-mono-num ${color}`}>
              {value > 0 ? `+${value.toFixed(1)}` : value.toFixed(1)}°
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-full min-h-[380px] rounded-2xl glass-panel border border-cyan-500/30 overflow-hidden flex flex-col font-mono shadow-2xl">
      {/* Top Banner overlay */}
      <div className="absolute top-3 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
        <div className="flex items-center gap-2 bg-gray-950/85 px-3 py-1.5 rounded-lg border border-cyan-500/40 backdrop-blur-md">
          <RotateCw className="w-4 h-4 text-cyan-400 animate-spin" />
          <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
            3D DIGITAL TWIN • REAL-TIME EARTH SPATIAL SYNC
          </span>
        </div>
        <div className="text-[10px] font-mono bg-gray-950/85 text-emerald-400 px-3 py-1 rounded-lg border border-emerald-500/40 flex items-center gap-1.5 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          SPATIAL ALTITUDE: <strong className="text-cyan-300 font-mono-num ml-1">{telemetry.altitude?.toFixed(1) || 0} m</strong>
        </div>
      </div>

      {/* 3D Canvas Mount */}
      <div ref={mountRef} className="w-full h-full absolute inset-0 z-0"></div>

      {/* Left Overlay: 3 Radial Arc Gauges */}
      <div className="absolute top-16 left-4 z-10 flex flex-col gap-2 pointer-events-auto">
        <RadialGauge title="ROLL" value={telemetry.roll} min={-180} max={180} unit="°" color="text-cyan-400" />
        <RadialGauge title="PITCH" value={telemetry.pitch} min={-90} max={90} unit="°" color="text-teal-400" />
        <RadialGauge title="YAW" value={telemetry.yaw} min={-180} max={180} unit="°" color="text-indigo-400" />
      </div>

      {/* Right Overlay: Flight Summary Panel */}
      <div className="absolute top-16 right-4 z-10 w-52 glass-panel rounded-xl p-3 border border-cyan-500/30 bg-gray-950/85 backdrop-blur-md font-mono space-y-2 pointer-events-auto text-xs shadow-xl">
        <div className="text-[10px] text-gray-300 font-extrabold border-b border-gray-800 pb-1 uppercase tracking-wider flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            FLIGHT SUMMARY
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-gray-400">APOGEE (EST.):</span>
            <span className="text-cyan-300 font-bold font-mono-num">{telemetry.apogeeEst?.toFixed(1) || '0.0'} m</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">MAX SPEED (EST.):</span>
            <span className="text-teal-300 font-bold font-mono-num">{telemetry.maxSpeedEst?.toFixed(1) || '0.0'} m/s</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">FLIGHT TIME:</span>
            <span className="text-amber-300 font-bold font-mono-num">{telemetry.flightTimeSec || 0}s</span>
          </div>

          <div className="flex justify-between items-center pt-1 border-t border-gray-800">
            <span className="text-gray-400">STATUS:</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              telemetry.flightStatus === 'POWERED ASCENT'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse'
                : telemetry.flightStatus === 'DESCENT' || telemetry.flightStatus === 'DROGUE CHUTE'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
            }`}>
              {telemetry.flightStatus}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">STAGE:</span>
            <span className="text-gray-200 font-bold">{telemetry.stage}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">MODE:</span>
            <span className={`font-bold ${telemetry.systemMode === 'NOMINAL' ? 'text-emerald-400' : 'text-amber-400'}`}>
              {telemetry.systemMode}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
