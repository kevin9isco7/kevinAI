
import React, { useMemo } from 'react';
import { JarvisState } from '../types';

interface ArcReactorProps {
  state: JarvisState;
  onClick: () => void;
}

const ArcReactor: React.FC<ArcReactorProps> = ({ state, onClick }) => {
  const isListening = state === JarvisState.LISTENING;
  const isSpeaking = state === JarvisState.SPEAKING;
  const isThinking = state === JarvisState.THINKING;
  const isActive = isListening || isSpeaking || isThinking;

  const glowIntensity = useMemo(() => {
    if (isSpeaking) return 'drop-shadow(0 0 15px rgba(250, 204, 21, 0.9))';
    if (isListening) return 'drop-shadow(0 0 10px rgba(250, 204, 21, 0.6))';
    if (isThinking) return 'drop-shadow(0 0 12px rgba(251, 146, 60, 0.7))';
    return 'drop-shadow(0 0 5px rgba(250, 204, 21, 0.2))';
  }, [state]);

  return (
    <div className="relative flex items-center justify-center p-12 select-none group">
      {/* Background Pulse */}
      <div className={`absolute w-72 h-72 rounded-full transition-all duration-700 ${isActive ? 'bg-yellow-500/10 scale-110 blur-3xl animate-pulse' : 'bg-transparent'}`}></div>

      {/* Main Interactive Orb Container */}
      <div 
        onClick={onClick}
        className="relative z-20 w-48 h-48 cursor-pointer transition-transform duration-500 active:scale-95 flex items-center justify-center"
      >
        {/* Holographic Neural SVG */}
        <svg 
          viewBox="0 0 200 200" 
          className="w-full h-full transform-gpu"
          style={{ filter: glowIntensity }}
        >
          {/* External Orbital Rings */}
          <circle 
            cx="100" cy="100" r="95" 
            fill="none" 
            stroke="rgba(250, 204, 21, 0.1)" 
            strokeWidth="0.5" 
            strokeDasharray="10 5"
            className="animate-[spin_20s_linear_infinite]"
          />
          <circle 
            cx="100" cy="100" r="88" 
            fill="none" 
            stroke="rgba(250, 204, 21, 0.15)" 
            strokeWidth="1" 
            strokeDasharray="1 10"
            className="animate-[spin_15s_linear_infinite_reverse]"
          />

          {/* Neural Web Paths (Layer 1) */}
          <g className={isActive ? 'animate-[spin_30s_linear_infinite]' : 'animate-[spin_60s_linear_infinite]'}>
            {[...Array(8)].map((_, i) => (
              <path
                key={`path1-${i}`}
                d={`M100 100 Q ${100 + Math.sin(i) * 50} ${100 + Math.cos(i) * 50} ${100 + Math.sin(i + 1) * 80} ${100 + Math.cos(i + 1) * 80}`}
                fill="none"
                stroke="rgba(250, 204, 21, 0.3)"
                strokeWidth="0.5"
                className={isActive ? 'animate-neural-dash' : ''}
                style={{ strokeDasharray: '40 160', strokeDashoffset: i * 25 }}
              />
            ))}
          </g>

          {/* Neural Web Paths (Layer 2 - Reverse) */}
          <g className={isActive ? 'animate-[spin_25s_linear_infinite_reverse]' : 'animate-[spin_50s_linear_infinite_reverse]'}>
            {[...Array(6)].map((_, i) => (
              <path
                key={`path2-${i}`}
                d={`M100 100 T ${100 + Math.sin(i * 2) * 70} ${100 + Math.cos(i * 2) * 70}`}
                fill="none"
                stroke="rgba(250, 204, 21, 0.2)"
                strokeWidth="0.8"
                className={isActive ? 'animate-neural-dash' : ''}
                style={{ strokeDasharray: '20 180', strokeDashoffset: i * 40 }}
              />
            ))}
          </g>

          {/* Glowing Nodes */}
          {[...Array(12)].map((_, i) => {
            const angle = (i / 12) * Math.PI * 2;
            const x = 100 + Math.cos(angle) * 75;
            const y = 100 + Math.sin(angle) * 75;
            return (
              <circle
                key={`node-${i}`}
                cx={x} cy={y}
                r={isActive ? (Math.random() * 2 + 1) : 1}
                fill="#facc15"
                className={isActive ? 'animate-pulse' : 'opacity-40'}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            );
          })}

          {/* Core Sphere */}
          <defs>
            <radialGradient id="coreGradient">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </radialGradient>
          </defs>
          
          <circle 
            cx="100" cy="100" r="25" 
            fill="url(#coreGradient)" 
            className={`transition-all duration-500 ${isActive ? 'scale-110' : 'scale-90 opacity-60'}`}
          />
          
          {/* Core Sparkle */}
          <circle 
            cx="100" cy="100" r="10" 
            fill="white" 
            className="animate-ping opacity-20"
          />
        </svg>

        {/* CSS Only Rotating Detail */}
        <div className={`absolute inset-0 border-[1px] border-yellow-500/20 rounded-full ${isActive ? 'animate-[spin_8s_linear_infinite]' : ''}`}>
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-[1px] bg-yellow-400"></div>
           <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[1px] bg-yellow-400"></div>
        </div>
      </div>

      {/* Floating Status Text */}
      <div className="absolute -bottom-12 flex flex-col items-center gap-1">
        <div className={`text-[9px] font-orbitron tracking-[0.4em] uppercase transition-colors duration-500 ${isActive ? 'text-yellow-400' : 'text-sky-500/40'}`}>
          {state === JarvisState.IDLE ? 'NEURAL CORE STANDBY' : `KEVIN CORE: ${state}`}
        </div>
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={`w-3 h-[2px] rounded-full transition-all duration-500 ${isActive ? 'bg-yellow-500 animate-pulse' : 'bg-sky-900'}`} style={{ animationDelay: `${i * 0.2}s` }}></div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes neural-dash {
          to { stroke-dashoffset: -200; }
        }
        .animate-neural-dash {
          animation: neural-dash 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default ArcReactor;
