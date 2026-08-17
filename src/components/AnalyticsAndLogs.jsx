import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Table, Download, BarChart2, PieChart, Activity, RefreshCw } from 'lucide-react';
import { telemetryService } from '../services/TelemetryService';

// Register Chart.js Modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsAndLogs({ telemetry }) {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState({
    packetsReceived: 0,
    packetsLost: 0
  });

  // Subscribe to log updates and packet loss metrics
  useEffect(() => {
    const unsubLogs = telemetryService.subscribeLogs((newLogs) => {
      setLogs([...newLogs]);
    });

    const unsubStatus = telemetryService.subscribeStatus((newStatus) => {
      setStatus({
        packetsReceived: newStatus.packetsReceived,
        packetsLost: newStatus.packetsLost
      });
    });

    return () => {
      unsubLogs();
      unsubStatus();
    };
  }, []);

  // Compute Last 20 data points for smooth line charts
  const historyWindow = logs.slice(0, 25).reverse();
  const timeLabels = historyWindow.map(item => item.timestamp?.split('.')[0] || '');

  // Altitude Chart Data
  const altitudeData = {
    labels: timeLabels,
    datasets: [
      {
        label: 'Altitude (m)',
        data: historyWindow.map(item => item.altitude),
        borderColor: '#06B6D4',
        backgroundColor: 'rgba(6, 182, 212, 0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointHoverRadius: 5
      }
    ]
  };

  // Pressure Chart Data
  const pressureData = {
    labels: timeLabels,
    datasets: [
      {
        label: 'Pressure (kPa)',
        data: historyWindow.map(item => (item.pressure / 10).toFixed(2)),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 2
      }
    ]
  };

  // Packet Status Bar Chart Data
  const packetBarData = {
    labels: timeLabels.slice(-10),
    datasets: [
      {
        label: 'Received',
        data: historyWindow.slice(-10).map(() => 1),
        backgroundColor: '#10B981',
        borderRadius: 3
      },
      {
        label: 'Lost',
        data: historyWindow.slice(-10).map((item) => (item.vibration === 1 && Math.random() < 0.2 ? 1 : 0)),
        backgroundColor: '#EF4444',
        borderRadius: 3
      }
    ]
  };

  // Packet Loss Donut Data
  const totalPackets = Math.max(1, status.packetsReceived + status.packetsLost);
  const lossPercentage = ((status.packetsLost / totalPackets) * 100).toFixed(2);

  const doughnutData = {
    labels: ['Received', 'Lost'],
    datasets: [
      {
        data: [status.packetsReceived || 1, status.packetsLost || 0],
        backgroundColor: ['#10B981', '#EF4444'],
        borderWidth: 0
      }
    ]
  };

  // Chart Styling Configurations
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111827',
        borderColor: '#06B6D4',
        borderWidth: 1,
        titleFont: { family: 'JetBrains Mono' },
        bodyFont: { family: 'JetBrains Mono' }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(31, 41, 55, 0.5)' },
        ticks: { color: '#6B7280', font: { family: 'JetBrains Mono', size: 9 }, maxTicksLimit: 6 }
      },
      y: {
        grid: { color: 'rgba(31, 41, 55, 0.5)' },
        ticks: { color: '#9CA3AF', font: { family: 'JetBrains Mono', size: 9 } }
      }
    }
  };

  // Export Log Table as CSV file
  const handleExportCSV = () => {
    if (logs.length === 0) return;
    const headers = ['Timestamp [IST]', 'PacketID', 'Altitude (m)', 'Pressure (hPa)', 'Temp (C)', 'Latitude (N)', 'Longitude (E)', 'Speed (m/s)', 'Vibration', 'Satellites'];
    const rows = logs.map(l => [
      l.timestamp, l.packetId, l.altitude, l.pressure, l.temperature, l.latitude, l.longitude, l.speed, l.vibration, l.satellites
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rocket_telemetry_log_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 font-mono">
      {/* Chart 1: Altitude vs Time */}
      <div className="lg:col-[#span-3] lg:col-span-3 glass-panel rounded-xl p-3 border border-cyan-500/30 flex flex-col justify-between h-56">
        <div className="flex justify-between items-center text-[10px] text-cyan-400 font-bold border-b border-gray-800 pb-1 uppercase">
          <span>ALTITUDE vs TIME</span>
          <Activity className="w-3.5 h-3.5" />
        </div>
        <div className="h-40 w-full pt-1">
          <Line data={altitudeData} options={chartOptions} />
        </div>
      </div>

      {/* Chart 2: Pressure vs Time */}
      <div className="lg:col-span-3 glass-panel rounded-xl p-3 border border-cyan-500/30 flex flex-col justify-between h-56">
        <div className="flex justify-between items-center text-[10px] text-teal-400 font-bold border-b border-gray-800 pb-1 uppercase">
          <span>PRESSURE vs TIME</span>
          <Activity className="w-3.5 h-3.5" />
        </div>
        <div className="h-40 w-full pt-1">
          <Line data={pressureData} options={chartOptions} />
        </div>
      </div>

      {/* Chart 3 & 4: Telemetry Packet Status & Loss Donut */}
      <div className="lg:col-span-2 glass-panel rounded-xl p-3 border border-cyan-500/30 flex flex-col justify-between h-56">
        <div className="flex justify-between items-center text-[10px] text-gray-300 font-bold border-b border-gray-800 pb-1 uppercase">
          <span>PACKET LOSS %</span>
          <PieChart className="w-3.5 h-3.5 text-emerald-400" />
        </div>
        <div className="flex items-center justify-between h-36">
          <div className="w-20 h-20 relative flex items-center justify-center">
            <Doughnut
              data={doughnutData}
              options={{
                cutout: '72%',
                plugins: { legend: { display: false } },
                maintainAspectRatio: false
              }}
            />
            <span className="absolute text-[10px] font-extrabold text-cyan-400 font-mono-num">
              {lossPercentage}%
            </span>
          </div>
          <div className="text-[10px] space-y-1">
            <div>
              <span className="text-gray-500 block">TOTAL</span>
              <span className="text-gray-200 font-bold font-mono-num">{totalPackets}</span>
            </div>
            <div>
              <span className="text-emerald-400 block">RECEIVED</span>
              <span className="text-emerald-400 font-bold font-mono-num">{status.packetsReceived}</span>
            </div>
            <div>
              <span className="text-red-400 block">LOST</span>
              <span className="text-red-400 font-bold font-mono-num">{status.packetsLost}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry Log Table */}
      <div className="lg:col-span-4 glass-panel rounded-xl p-3 border border-cyan-500/30 flex flex-col justify-between h-56">
        <div className="flex justify-between items-center border-b border-gray-800 pb-1 text-[10px]">
          <span className="font-bold text-cyan-400 uppercase flex items-center gap-1.5">
            <Table className="w-3.5 h-3.5 text-cyan-400" />
            TELEMETRY LOG TABLE
          </span>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1 text-[9px] bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 px-2 py-0.5 rounded hover:bg-cyan-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>EXPORT CSV</span>
          </button>
        </div>

        <div className="overflow-y-auto flex-1 my-1 text-[10px]">
          <table className="w-full text-left font-mono">
            <thead className="bg-gray-900/90 text-gray-400 sticky top-0 border-b border-gray-800">
              <tr>
                <th className="p-1">TIMESTAMP [IST]</th>
                <th className="p-1">ALT (m)</th>
                <th className="p-1">PRESS (kPa)</th>
                <th className="p-1">TEMP (°C)</th>
                <th className="p-1">SPEED (m/s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-gray-500">
                    Awaiting incoming telemetry packets...
                  </td>
                </tr>
              ) : (
                logs.slice(0, 15).map((log, idx) => (
                  <tr key={idx} className="hover:bg-cyan-500/5 text-gray-300">
                    <td className="p-1 text-cyan-300">{log.timestamp}</td>
                    <td className="p-1 font-bold">{log.altitude.toFixed(1)}</td>
                    <td className="p-1 text-teal-300">{(log.pressure / 10).toFixed(2)}</td>
                    <td className="p-1 text-amber-300">{log.temperature.toFixed(1)}</td>
                    <td className="p-1 text-emerald-300">{log.speed.toFixed(1)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
