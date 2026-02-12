
import React from 'react';
import { SystemStatus } from '../types';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { 
  Activity, 
  Terminal as TerminalIcon, 
  Layers, 
  Search, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  Shield, 
  Wifi,
  Zap
} from 'lucide-react';

export const StatusPanel: React.FC<{ status: SystemStatus, history: any[] }> = ({ status, history }) => (
  <div className="bg-slate-900/60 backdrop-blur-xl border border-yellow-500/20 p-4 rounded-xl font-orbitron text-[10px] tracking-wider w-72 shadow-2xl shadow-yellow-500/5 transition-all hover:border-yellow-500/40">
    <div className="flex items-center justify-between mb-4 border-b border-yellow-500/20 pb-2">
      <span className="text-yellow-400 uppercase flex items-center gap-2">
        <Activity className="w-4 h-4" /> System Telemetry
      </span>
      <span className="text-[8px] text-yellow-500/40 animate-pulse">LIVE FEED</span>
    </div>
    
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-end">
          <span className="text-yellow-500/60">CPU LOAD</span>
          <span className="text-yellow-400 font-bold">{status.cpu}%</span>
        </div>
        <div className="h-12 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history.length > 0 ? history : [{ cpu: 0 }]}>
              <Line type="monotone" dataKey="cpu" stroke="#facc15" strokeWidth={2} dot={false} isAnimationActive={false} />
              <YAxis domain={[0, 100]} hide />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-end">
          <span className="text-cyan-500/60">MEMORY CORE</span>
          <span className="text-cyan-400 font-bold">{status.memory}%</span>
        </div>
        <div className="h-12 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history.length > 0 ? history : [{ memory: 0 }]}>
              <Line type="monotone" dataKey="memory" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive={false} />
              <YAxis domain={[0, 100]} hide />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-end">
          <span className="text-indigo-500/60">UPLINK RATE</span>
          <span className="text-indigo-400 font-bold">{status.network} MBPS</span>
        </div>
        <div className="h-12 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history.length > 0 ? history : [{ network: 0 }]}>
              <Line type="monotone" dataKey="network" stroke="#6366f1" strokeWidth={2} dot={false} isAnimationActive={false} />
              <YAxis domain={[0, 1000]} hide />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="pt-3 border-t border-yellow-500/10 flex justify-between items-center text-[8px] opacity-60">
        <span>SESSION UPTIME</span>
        <span className="text-emerald-400">{status.uptime}</span>
      </div>
    </div>
  </div>
);

export const TerminalWidget: React.FC<{ logs: string[] }> = ({ logs }) => (
  <div className="bg-slate-950/80 border border-yellow-900/50 p-3 rounded-md font-mono text-[9px] h-48 flex flex-col w-full max-w-md shadow-inner">
    <div className="flex items-center gap-2 mb-2 text-yellow-500/60 uppercase text-[8px] font-orbitron">
      <TerminalIcon className="w-4 h-4" /> SYSTEM LOGS
    </div>
    <div className="flex-1 overflow-y-auto space-y-1 scrollbar-hide">
      {logs.map((log, i) => (
        <div key={i} className="flex gap-2">
          <span className="text-yellow-800 shrink-0">[{new Date().toLocaleTimeString()}]</span>
          <span className={log.includes('CRITICAL') || log.includes('ERROR') ? 'text-red-400' : 'text-yellow-400/80'}>{log}</span>
        </div>
      ))}
    </div>
  </div>
);

interface CapabilitiesWidgetProps {
  onCapabilityClick?: (capability: string) => void;
  isWakeEnabled?: boolean;
}

export const CapabilitiesWidget: React.FC<CapabilitiesWidgetProps> = ({ onCapabilityClick, isWakeEnabled }) => (
  <div className="bg-slate-900/60 backdrop-blur-xl border border-yellow-500/20 p-4 rounded-xl font-orbitron text-[10px] tracking-wider w-64 shadow-2xl shadow-yellow-500/5">
    <div className="flex items-center justify-between mb-4 border-b border-yellow-500/20 pb-2">
      <span className="text-yellow-400 uppercase flex items-center gap-2">
        <Layers className="w-4 h-4" /> Intelligence Matrix
      </span>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <button 
        onClick={() => onCapabilityClick?.('Search Web')}
        className="bg-yellow-500/5 p-2 rounded-lg border border-yellow-500/10 flex flex-col items-center gap-1 group hover:bg-yellow-500/20 transition-all active:scale-95"
      >
        <div className="text-yellow-400 group-hover:text-white transition-colors"><Search className="w-4 h-4" /></div>
        <span className="text-[8px]">WEB SEARCH</span>
      </button>
      <button 
        onClick={() => onCapabilityClick?.('Generate Image')}
        className="bg-yellow-500/5 p-2 rounded-lg border border-yellow-500/10 flex flex-col items-center gap-1 group hover:bg-yellow-500/20 transition-all active:scale-95"
      >
        <div className="text-yellow-400 group-hover:text-white transition-colors"><ImageIcon className="w-4 h-4" /></div>
        <span className="text-[8px]">IMAGING</span>
      </button>
      <button 
        onClick={() => onCapabilityClick?.('Generate Video')}
        className="bg-yellow-500/5 p-2 rounded-lg border border-yellow-500/10 flex flex-col items-center gap-1 group hover:bg-yellow-500/20 transition-all active:scale-95"
      >
        <div className="text-yellow-400 group-hover:text-white transition-colors"><VideoIcon className="w-4 h-4" /></div>
        <span className="text-[8px]">REGEN BRIEFING</span>
      </button>
      <button 
        onClick={() => onCapabilityClick?.('Toggle Wake')}
        className={`p-2 rounded-lg border flex flex-col items-center gap-1 group transition-all active:scale-95 ${isWakeEnabled ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]' : 'bg-yellow-500/5 border-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20'}`}
      >
        <div className={`${isWakeEnabled ? 'text-cyan-300' : 'text-yellow-400 group-hover:text-white'} transition-colors`}><Zap className="w-4 h-4" /></div>
        <span className="text-[8px]">NEURAL STANDBY</span>
      </button>
      <button 
        onClick={() => onCapabilityClick?.('System Security')}
        className="bg-yellow-500/5 p-2 rounded-lg border border-yellow-500/10 flex flex-col items-center gap-1 group hover:bg-yellow-500/20 transition-all active:scale-95"
      >
        <div className="text-yellow-400 group-hover:text-white transition-colors"><Shield className="w-4 h-4" /></div>
        <span className="text-[8px]">DEFENSE</span>
      </button>
      <button 
        onClick={() => onCapabilityClick?.('Network Status')}
        className="bg-yellow-500/5 p-2 rounded-lg border border-yellow-500/10 flex flex-col items-center gap-1 group hover:bg-yellow-500/20 transition-all active:scale-95"
      >
        <div className="text-yellow-400 group-hover:text-white transition-colors"><Wifi className="w-4 h-4" /></div>
        <span className="text-[8px]">MESH SCAN</span>
      </button>
    </div>
  </div>
);
