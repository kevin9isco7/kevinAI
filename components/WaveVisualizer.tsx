
import React from 'react';
import { JarvisState } from '../types';

interface WaveVisualizerProps {
  state: JarvisState;
}

const WaveVisualizer: React.FC<WaveVisualizerProps> = ({ state }) => {
  const isListening = state === JarvisState.LISTENING;
  const isSpeaking = state === JarvisState.SPEAKING;
  const isThinking = state === JarvisState.THINKING;
  const isError = state === JarvisState.ERROR;
  const isActive = isListening || isSpeaking || isThinking;

  const getColor = () => {
    switch (state) {
      case JarvisState.LISTENING: return 'bg-yellow-400';
      case JarvisState.SPEAKING: return 'bg-emerald-400';
      case JarvisState.THINKING: return 'bg-blue-400';
      case JarvisState.ERROR: return 'bg-red-500';
      default: return 'bg-yellow-400/20';
    }
  };

  const getGlow = () => {
    switch (state) {
      case JarvisState.LISTENING: return 'shadow-[0_0_12px_rgba(250,204,21,0.6)]';
      case JarvisState.SPEAKING: return 'shadow-[0_0_12px_rgba(52,211,153,0.6)]';
      case JarvisState.THINKING: return 'shadow-[0_0_12px_rgba(96,165,250,0.6)]';
      case JarvisState.ERROR: return 'shadow-[0_0_12px_rgba(239,68,68,0.6)]';
      default: return '';
    }
  };

  const getAnimation = (index: number) => {
    if (!isActive) return 'none';
    const delay = `${index * 0.03}s`;
    
    if (isThinking) {
      return `wave-breath ${2 + Math.random()}s ease-in-out infinite ${delay}`;
    }
    if (isSpeaking) {
      return `wave-jump-${index % 3} 0.5s ease-in-out infinite ${delay}`;
    }
    if (isListening) {
      return `wave-jump-${index % 3} 1.2s ease-in-out infinite ${delay}`;
    }
    if (isError) {
      return `wave-glitch 0.2s steps(2) infinite ${delay}`;
    }
    return 'none';
  };

  return (
    <div className="flex items-center justify-center gap-[3px] h-20 w-full max-w-md px-4 overflow-hidden transform-gpu">
      {[...Array(40)].map((_, i) => {
        const baseHeight = 15 + (Math.sin(i * 0.8) * 8);
        
        return (
          <div
            key={i}
            className={`w-[4px] rounded-full transition-all duration-300 ease-out ${getColor()} ${getGlow()} ${
              !isActive ? 'opacity-10' : 'opacity-90'
            }`}
            style={{
              height: isActive ? `${baseHeight + (isThinking ? 10 : 30)}%` : '4px',
              animation: getAnimation(i)
            }}
          ></div>
        );
      })}
      <style>{`
        @keyframes wave-jump-0 {
          0%, 100% { height: 20%; opacity: 0.7; }
          50% { height: 85%; opacity: 1; }
        }
        @keyframes wave-jump-1 {
          0%, 100% { height: 30%; opacity: 0.8; }
          50% { height: 65%; opacity: 1; }
        }
        @keyframes wave-jump-2 {
          0%, 100% { height: 15%; opacity: 0.6; }
          50% { height: 95%; opacity: 1; }
        }
        @keyframes wave-breath {
          0%, 100% { height: 20%; opacity: 0.4; transform: scaleY(1); }
          50% { height: 40%; opacity: 0.8; transform: scaleY(1.2); }
        }
        @keyframes wave-glitch {
          0% { height: 10%; opacity: 1; }
          50% { height: 100%; opacity: 0.5; }
          100% { height: 40%; opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default WaveVisualizer;
