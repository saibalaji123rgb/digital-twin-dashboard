/**
 * TelemetryService.js
 * High-performance, modular Aerospace Telemetry Engine with Web Serial API support
 * and high-fidelity physics-based Simulation Mode.
 */

export const INITIAL_TELEMETRY = {
  packetId: 0,
  latitude: 13.082700,
  longitude: 80.270700,
  roll: 0.0,
  pitch: 90.0, // Vertical on pad
  yaw: 0.0,
  temperature: 28.5,
  pressure: 1013.25, // hPa at sea level
  altitude: 0.0, // meters
  vibration: 0, // 0 = Normal, 1 = Alert
  satellites: 12,
  speed: 0.0, // m/s
  rssi: -97,
  snr: 1.25,
  timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false }) + '.' + Math.floor(Math.random() * 900 + 100),
  stage: 1,
  flightStatus: 'PRE-LAUNCH', // PRE-LAUNCH | POWERED ASCENT | STAGE SEPARATION | COASTING | APOGEE | DROGUE CHUTE | MAIN CHUTE LANDING | TOUCHDOWN / LANDED
  systemMode: 'NOMINAL',
  apogeeEst: 0.0,
  maxSpeedEst: 0.0,
  flightTimeSec: 0,
  health: {
    avionics: 'NOMINAL',
    sensors: 'NOMINAL',
    lora: 'NOMINAL',
    power: 'NOMINAL',
    propulsion: 'NOMINAL'
  },
  alerts: {
    critical: 0,
    warning: 0,
    normal: 5
  }
};

export class TelemetryService {
  constructor() {
    this.listeners = new Set();
    this.statusListeners = new Set();
    this.logListeners = new Set();

    this.currentData = { ...INITIAL_TELEMETRY };
    this.isSimulating = true;
    this.isConnected = false;
    this.serialPort = null;
    this.serialReader = null;
    this.baudRate = 9600;

    // Packet statistics
    this.packetsReceived = 0;
    this.packetsLost = 0;
    this.lastPacketId = -1;
    this.logsHistory = [];

    // Simulation physics state
    this.simTimer = null;
    this.simTimeSec = 0;
    this.simVelocity = 0;
    this.simAltitude = 0;
    this.simLat = 13.082700;
    this.simLon = 80.270700;
    this.launchPadLat = 13.082700;
    this.launchPadLon = 80.270700;

    // Start simulation by default
    this.startSimulation();
  }

  // Subscribe to telemetry updates
  subscribe(callback) {
    this.listeners.add(callback);
    callback(this.currentData);
    return () => this.listeners.delete(callback);
  }

  // Subscribe to connection status changes
  subscribeStatus(callback) {
    this.statusListeners.add(callback);
    callback({
      isConnected: this.isConnected,
      isSimulating: this.isSimulating,
      baudRate: this.baudRate,
      packetsReceived: this.packetsReceived,
      packetsLost: this.packetsLost,
      rssi: this.currentData.rssi,
      snr: this.currentData.snr
    });
    return () => this.statusListeners.delete(callback);
  }

  // Subscribe to telemetry log table updates
  subscribeLogs(callback) {
    this.logListeners.add(callback);
    callback(this.logsHistory);
    return () => this.logListeners.delete(callback);
  }

  notifyListeners() {
    this.listeners.forEach(cb => cb(this.currentData));
    this.logListeners.forEach(cb => cb(this.logsHistory));
  }

  notifyStatus() {
    const statusObj = {
      isConnected: this.isConnected,
      isSimulating: this.isSimulating,
      baudRate: this.baudRate,
      packetsReceived: this.packetsReceived,
      packetsLost: this.packetsLost,
      rssi: this.currentData.rssi,
      snr: this.currentData.snr
    };
    this.statusListeners.forEach(cb => cb(statusObj));
  }

  // Set baud rate
  setBaudRate(rate) {
    this.baudRate = parseInt(rate, 10);
    this.notifyStatus();
  }

  // Toggle Simulation Mode
  toggleSimulation(enable) {
    this.isSimulating = enable;
    if (enable) {
      if (this.serialPort) {
        this.disconnectSerial();
      }
      this.startSimulation();
    } else {
      this.stopSimulation();
    }
    this.notifyStatus();
  }

  // Start Simulation Loop
  startSimulation() {
    if (this.simTimer) clearInterval(this.simTimer);
    
    this.simTimer = setInterval(() => {
      this.tickSimulation();
    }, 1000);
  }

  stopSimulation() {
    if (this.simTimer) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
  }

  // Physics Simulation Step
  tickSimulation() {
    this.simTimeSec += 1;
    let packetId = this.packetsReceived + this.packetsLost + 1;

    // Random packet loss simulation (2% chance)
    if (Math.random() < 0.02 && this.simTimeSec > 5) {
      this.packetsLost += 1;
      this.notifyStatus();
      return;
    }

    let status = 'POWERED ASCENT';
    let stage = 1;
    let accel = 0;
    let roll = (Math.sin(this.simTimeSec * 0.1) * 3).toFixed(2);
    let pitch = (90 - Math.min(this.simTimeSec * 0.8, 45) + (Math.cos(this.simTimeSec * 0.2) * 1.5)).toFixed(2);
    let yaw = (Math.sin(this.simTimeSec * 0.05) * 5).toFixed(2);
    let vibration = 0;

    if (this.simTimeSec < 5) {
      status = 'PRE-LAUNCH';
      this.simVelocity = 0;
      this.simAltitude = 0;
      pitch = 89.8;
    } else if (this.simTimeSec < 35) {
      // Stage 1 Boost
      status = 'POWERED ASCENT';
      stage = 1;
      accel = 18 - (this.simTimeSec * 0.1);
      this.simVelocity += accel;
      this.simAltitude += this.simVelocity;
      if (Math.random() < 0.15) vibration = 1;
    } else if (this.simTimeSec < 40) {
      // Stage Separation
      status = 'STAGE SEPARATION';
      stage = 2;
      vibration = 1;
      this.simVelocity += 2;
      this.simAltitude += this.simVelocity;
    } else if (this.simTimeSec < 80) {
      // Stage 2 Coasting to Apogee
      status = 'COASTING';
      stage = 2;
      this.simVelocity = Math.max(5, this.simVelocity - 9.8 * 0.8);
      this.simAltitude += this.simVelocity;
    } else if (this.simTimeSec < 140) {
      // Descent - Drogue Parachute
      status = 'DROGUE CHUTE';
      stage = 2;
      this.simVelocity = -12.5;
      this.simAltitude = Math.max(0, this.simAltitude + this.simVelocity);
      pitch = (15 + Math.sin(this.simTimeSec) * 10).toFixed(2);
    } else {
      // Main Parachute Landing
      status = 'MAIN CHUTE LANDING';
      stage = 2;
      this.simVelocity = -4.2;
      this.simAltitude = Math.max(0, this.simAltitude + this.simVelocity);
      if (this.simAltitude <= 0) {
        this.simAltitude = 0;
        this.simVelocity = 0;
        status = 'TOUCHDOWN / LANDED';
      }
    }

    // Atmospheric Pressure calculation (barometric formula)
    let pressure = (1013.25 * Math.exp(-this.simAltitude / 8400)).toFixed(2);
    let temp = (28.5 - (this.simAltitude / 1000) * 6.5 + (Math.random() * 0.4 - 0.2)).toFixed(1);

    // Dynamic trajectory drift towards North-East over Bay of Bengal
    if (this.simAltitude > 0) {
      this.simLat += 0.00008 + (this.simVelocity * 0.000005);
      this.simLon += 0.00012 + (this.simVelocity * 0.000007);
    }

    // RF RSSI / SNR degradation with altitude
    let rssi = Math.max(-115, Math.floor(-65 - (this.simAltitude / 80) + (Math.random() * 4 - 2)));
    let snr = parseFloat((8.5 - (this.simAltitude / 400) + (Math.random() * 0.6 - 0.3)).toFixed(2));

    this.packetsReceived += 1;
    this.lastPacketId = packetId;

    const timestamp = new Date().toLocaleTimeString('en-IN', { hour12: false }) + '.' + String(Math.floor(Math.random() * 900 + 100)).padStart(3, '0');

    // Update estimates
    const apogeeEst = Math.max(this.currentData.apogeeEst || 0, parseFloat(this.simAltitude.toFixed(1)));
    const maxSpeedEst = Math.max(this.currentData.maxSpeedEst || 0, parseFloat(this.simVelocity.toFixed(1)));

    // System Health dynamic evaluation
    let avionicsHealth = 'NOMINAL';
    let sensorHealth = 'NOMINAL';
    let loraHealth = rssi < -110 ? 'WARNING' : 'NOMINAL';
    let propulsionHealth = vibration === 1 && status === 'POWERED ASCENT' ? 'WARNING' : 'NOMINAL';

    this.currentData = {
      packetId,
      latitude: parseFloat(this.simLat.toFixed(6)),
      longitude: parseFloat(this.simLon.toFixed(6)),
      roll: parseFloat(roll),
      pitch: parseFloat(pitch),
      yaw: parseFloat(yaw),
      temperature: parseFloat(temp),
      pressure: parseFloat(pressure),
      altitude: parseFloat(this.simAltitude.toFixed(1)),
      vibration,
      satellites: Math.min(14, 8 + Math.floor(this.simAltitude / 300)),
      speed: parseFloat(Math.abs(this.simVelocity).toFixed(1)),
      rssi,
      snr,
      timestamp,
      stage,
      flightStatus: status,
      systemMode: loraHealth === 'WARNING' || propulsionHealth === 'WARNING' ? 'MARGINAL' : 'NOMINAL',
      apogeeEst,
      maxSpeedEst,
      flightTimeSec: this.simTimeSec,
      health: {
        avionics: avionicsHealth,
        sensors: sensorHealth,
        lora: loraHealth,
        power: 'NOMINAL',
        propulsion: propulsionHealth
      },
      alerts: {
        critical: vibration === 1 ? 1 : 0,
        warning: loraHealth === 'WARNING' ? 1 : 0,
        normal: 5
      }
    };

    // Maintain max 100 log entries in memory
    this.logsHistory.unshift({ ...this.currentData });
    if (this.logsHistory.length > 100) {
      this.logsHistory.pop();
    }

    this.notifyListeners();
    this.notifyStatus();
  }

  // Web Serial API - Connect to Hardware COM Port
  async connectSerial() {
    if (!('serial' in navigator)) {
      throw new Error('Web Serial API is not supported in this browser. Please use Chrome or Edge.');
    }

    try {
      this.serialPort = await navigator.serial.requestPort();
      await this.serialPort.open({ baudRate: this.baudRate });

      this.isConnected = true;
      this.isSimulating = false;
      this.stopSimulation();
      this.notifyStatus();

      this.readSerialStream();
    } catch (err) {
      console.error('Serial Connection Error:', err);
      this.isConnected = false;
      this.notifyStatus();
      throw err;
    }
  }

  // Disconnect Web Serial Port
  async disconnectSerial() {
    try {
      if (this.serialReader) {
        await this.serialReader.cancel();
        this.serialReader = null;
      }
      if (this.serialPort) {
        await this.serialPort.close();
        this.serialPort = null;
      }
    } catch (err) {
      console.error('Error closing serial port:', err);
    } finally {
      this.isConnected = false;
      this.notifyStatus();
    }
  }

  // Read serial stream line by line
  async readSerialStream() {
    const textDecoder = new TextDecoderStream();
    const readableStreamClosed = this.serialPort.readable.pipeTo(textDecoder.writable);
    const reader = textDecoder.readable.getReader();
    this.serialReader = reader;

    let buffer = '';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          reader.releaseLock();
          break;
        }
        if (value) {
          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            this.parseSerialPacket(line.trim());
          }
        }
      }
    } catch (err) {
      console.error('Error reading serial stream:', err);
    } finally {
      this.isConnected = false;
      this.notifyStatus();
    }
  }

  // Parse incoming raw CSV packet or RSSI line
  parseSerialPacket(rawLine) {
    if (!rawLine) return;

    if (rawLine.includes('RSSI:') || rawLine.includes('SNR:')) {
      const matchRssi = rawLine.match(/RSSI:(-?\d+)/);
      const matchSnr = rawLine.match(/SNR:([-?\d.]+)/);
      if (matchRssi) this.currentData.rssi = parseInt(matchRssi[1], 10);
      if (matchSnr) this.currentData.snr = parseFloat(matchSnr[1]);
      this.notifyStatus();
      return;
    }

    const parts = rawLine.split(',').map(p => p.trim());
    if (parts.length >= 11) {
      const packetId = parseInt(parts[0], 10) || (this.packetsReceived + 1);
      const latitude = parseFloat(parts[1]) || 13.0827;
      const longitude = parseFloat(parts[2]) || 80.2707;
      const roll = parseFloat(parts[3]) || 0.0;
      const pitch = parseFloat(parts[4]) || 0.0;
      const yaw = parseFloat(parts[5]) || 0.0;
      const temperature = parseFloat(parts[6]) || 25.0;
      const pressure = parseFloat(parts[7]) || 1013.25;
      const altitude = parseFloat(parts[8]) || 0.0;
      const vibration = parseInt(parts[9], 10) || 0;
      const satellites = parseInt(parts[10], 10) || 8;

      if (this.lastPacketId !== -1 && packetId > this.lastPacketId + 1) {
        this.packetsLost += (packetId - this.lastPacketId - 1);
      }
      this.lastPacketId = packetId;
      this.packetsReceived += 1;

      const altDelta = Math.abs(altitude - this.currentData.altitude);
      const speed = parseFloat((altDelta * 10).toFixed(1));

      const timestamp = new Date().toLocaleTimeString('en-IN', { hour12: false }) + '.' + String(Math.floor(Math.random() * 900 + 100)).padStart(3, '0');

      const apogeeEst = Math.max(this.currentData.apogeeEst || 0, altitude);
      const maxSpeedEst = Math.max(this.currentData.maxSpeedEst || 0, speed);

      this.currentData = {
        ...this.currentData,
        packetId,
        latitude,
        longitude,
        roll,
        pitch,
        yaw,
        temperature,
        pressure,
        altitude,
        vibration,
        satellites,
        speed,
        timestamp,
        apogeeEst,
        maxSpeedEst,
        flightStatus: altitude > 50 ? (altitude < this.currentData.altitude ? 'DESCENT' : 'POWERED ASCENT') : 'PRE-LAUNCH'
      };

      this.logsHistory.unshift({ ...this.currentData });
      if (this.logsHistory.length > 100) this.logsHistory.pop();

      this.notifyListeners();
      this.notifyStatus();
    }
  }

  // Clear Flight Path / Reset stats
  resetFlightData() {
    this.packetsReceived = 0;
    this.packetsLost = 0;
    this.simTimeSec = 0;
    this.simAltitude = 0;
    this.simVelocity = 0;
    this.simLat = 13.082700;
    this.simLon = 80.270700;
    this.logsHistory = [];
    this.currentData = { ...INITIAL_TELEMETRY };
    this.notifyListeners();
    this.notifyStatus();
  }
}

// Singleton instance export
export const telemetryService = new TelemetryService();
