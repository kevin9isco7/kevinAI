
import React from 'react';
import { X } from 'lucide-react';

interface VideoModalProps {
  url: string;
  onClose: () => void;
}

const VideoModal: React.FC<VideoModalProps> = ({ url, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="relative w-full max-w-5xl aspect-video bg-slate-900 border-2 border-yellow-500/30 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(250,204,21,0.2)]">
        <div className="absolute top-4 right-4 z-[110]">
          <button 
            onClick={onClose}
            className="p-2 bg-black/50 hover:bg-yellow-500/20 text-yellow-400 rounded-full transition-colors border border-yellow-500/20"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        {/* Holographic Overlay Effects */}
        <div className="absolute inset-0 pointer-events-none z-10 opacity-30">
          <div className="absolute inset-0 bg-gradient-to-t from-yellow-500/10 to-transparent"></div>
          <div className="scanline"></div>
        </div>

        <video 
          src={url} 
          autoPlay 
          controls 
          className="w-full h-full object-cover"
        />

        <div className="absolute bottom-6 left-6 z-20 font-orbitron text-[10px] tracking-[0.4em] text-yellow-400/60 uppercase">
          System Briefing // Neural Output 01
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
