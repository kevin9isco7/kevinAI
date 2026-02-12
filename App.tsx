
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { JarvisState, SystemStatus } from './types.ts';
import { SYSTEM_INIT_LOGS } from './constants.tsx';
import ArcReactor from './components/ArcReactor.tsx';
import WaveVisualizer from './components/WaveVisualizer.tsx';
import { StatusPanel, TerminalWidget, CapabilitiesWidget } from './components/Widgets.tsx';
import VideoModal from './components/VideoModal.tsx';
import { 
  getGeminiSession, 
  decode, 
  decodeAudioData, 
  generateGreetingAudio, 
  generateSystemBriefing 
} from './services/gemini.ts';
import { LiveServerMessage } from '@google/genai';

/**
 * App component serving as the central hub for the KEVIN AI interface.
 * Removed mandatory startup authorization as per user request.
 */
const App: React.FC = () => {
  const [state, setState] = useState<JarvisState>(JarvisState.IDLE);
  const [logs, setLogs] = useState<string[]>(SYSTEM_INIT_LOGS);
  const [status, setStatus] = useState<SystemStatus>({
    cpu: 12, memory: 45, network: 120, uptime: '00:00:00'
  });
  const [statusHistory, setStatusHistory] = useState<any[]>([]);
  const [briefingUrl, setBriefingUrl] = useState<string | null>(null);
  const [showVideo, setShowVideo] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(false);

  const audioContexts = useRef<{
    input: AudioContext | null;
    output: AudioContext | null;
  }>({ input: null, output: null });

  const sessionRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const streamRef = useRef<MediaStream | null>(null);

  const addLog = (msg: string) => setLogs(prev => [msg, ...prev].slice(0, 50));

  // Simulation of system telemetry for the UI
  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const cpu = Math.floor(Math.random() * 20) + 10;
      const memory = Math.floor(Math.random() * 10) + 40;
      const network = Math.floor(Math.random() * 200) + 50;
      const uptimeSec = Math.floor((Date.now() - start) / 1000);
      const h = Math.floor(uptimeSec / 3600).toString().padStart(2, '0');
      const m = Math.floor((uptimeSec % 3600) / 60).toString().padStart(2, '0');
      const s = (uptimeSec % 60).toString().padStart(2, '0');
      
      const newStatus = { cpu, memory, network, uptime: `${h}:${m}:${s}` };
      setStatus(newStatus);
      setStatusHistory(prev => [...prev, newStatus].slice(-20));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Initial greeting logic - now triggers immediately on mount
  useEffect(() => {
    const greet = async () => {
      try {
        addLog("System: Synthesizing temporal greeting...");
        const base64 = await generateGreetingAudio();
        if (base64) {
          if (!audioContexts.current.output) {
            audioContexts.current.output = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          }
          const ctx = audioContexts.current.output;
          const buffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.addEventListener('ended', () => {
            addLog("KEVIN: Systems online. Awaiting your command, sir.");
          });
          source.start(0);
        }
      } catch (e: any) {
        console.warn("Greeting audio generation failed", e);
        // If the key is missing or invalid, trigger the selector
        if (e.message?.includes('entity was not found') || e.message?.includes('API_KEY')) {
          addLog("System: Neural handshake required for audio synthesis.");
          if (window.aistudio?.openSelectKey) window.aistudio.openSelectKey();
        }
      }
    };
    greet();
  }, []);

  const stopAudio = () => {
    for (const source of sourcesRef.current) {
      try { source.stop(); } catch (e) {}
    }
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const handleLiveMessage = useCallback(async (message: LiveServerMessage) => {
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio && audioContexts.current.output) {
      const ctx = audioContexts.current.output;
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
      
      try {
        const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.addEventListener('ended', () => {
          sourcesRef.current.delete(source);
          if (sourcesRef.current.size === 0) setState(JarvisState.LISTENING);
        });
        source.start(nextStartTimeRef.current);
        nextStartTimeRef.current += audioBuffer.duration;
        sourcesRef.current.add(source);
        setState(JarvisState.SPEAKING);
      } catch (err) {
        console.error("Audio decode failure", err);
      }
    }

    if (message.serverContent?.interrupted) {
      stopAudio();
      setState(JarvisState.LISTENING);
    }

    if (message.serverContent?.inputTranscription) addLog(`User: ${message.serverContent.inputTranscription.text}`);
    if (message.serverContent?.outputTranscription) addLog(`KEVIN: ${message.serverContent.outputTranscription.text}`);

    if (message.toolCall) {
      for (const fc of message.toolCall.functionCalls) {
        addLog(`System: Executing neural tool ${fc.name}...`);
        sessionRef.current?.then((session) => {
          session.sendToolResponse({
            functionResponses: [{
              id: fc.id,
              name: fc.name,
              response: { result: "Action confirmed." },
            }]
          });
        });
      }
    }
  }, []);

  const startSession = async () => {
    try {
      if (!audioContexts.current.input) audioContexts.current.input = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      if (!audioContexts.current.output) audioContexts.current.output = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const callbacks = {
        onopen: () => {
          addLog("Neural link established. Awaiting wake word.");
          setState(JarvisState.LISTENING);
          const source = audioContexts.current.input!.createMediaStreamSource(stream);
          const processor = audioContexts.current.input!.createScriptProcessor(4096, 1, 1);
          processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const int16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
            sessionRef.current?.then((session) => {
              session.sendRealtimeInput({
                media: { data: btoa(String.fromCharCode(...new Uint8Array(int16.buffer))), mimeType: 'audio/pcm;rate=16000' }
              });
            });
          };
          source.connect(processor);
          processor.connect(audioContexts.current.input!.destination);
        },
        onmessage: handleLiveMessage,
        onerror: (e: any) => {
          setState(JarvisState.ERROR);
          if (e.message?.includes('entity was not found')) {
            addLog("System: Neural link failed. Please authorize API key.");
            if (window.aistudio?.openSelectKey) window.aistudio.openSelectKey();
          }
        },
        onclose: () => setState(JarvisState.IDLE)
      };

      sessionRef.current = getGeminiSession(callbacks);
    } catch (err: any) {
      setState(JarvisState.ERROR);
      addLog("System: Neural link initiation failed.");
    }
  };

  const toggleSession = () => {
    if (state !== JarvisState.IDLE && state !== JarvisState.ERROR) {
      sessionRef.current?.then((s) => s.close());
      streamRef.current?.getTracks().forEach(t => t.stop());
      stopAudio();
      setState(JarvisState.IDLE);
    } else {
      startSession();
    }
  };

  const handleCapability = async (cap: string) => {
    if (cap === 'Generate Video') {
      // For Veo models, key selection is mandatory
      try {
        const hasKey = await window.aistudio?.hasSelectedApiKey();
        if (!hasKey && window.aistudio?.openSelectKey) {
          addLog("System: Neural handshake required for video synthesis.");
          await window.aistudio.openSelectKey();
        }
        
        setIsVideoLoading(true);
        addLog("System: Commencing Veo 3.1 Neural Render...");
        const url = await generateSystemBriefing();
        setBriefingUrl(url);
        setShowVideo(true);
      } catch (err: any) {
        addLog("System: Neural Render failed.");
        if (err.message?.includes('entity was not found')) {
           if (window.aistudio?.openSelectKey) window.aistudio.openSelectKey();
        }
      } finally {
        setIsVideoLoading(false);
      }
    } else {
      addLog(`System: ${cap} initialized.`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-orbitron overflow-hidden selection:bg-yellow-500/30">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-5">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      </div>

      <header className="relative z-10 flex items-center justify-between px-8 py-4 border-b border-yellow-500/10 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse shadow-[0_0_8px_#facc15]"></div>
          <div className="text-sm tracking-[0.3em] font-bold text-yellow-500 uppercase">KEVIN Tech Studios // AI-CORE</div>
        </div>
        <div className="flex gap-8 text-[9px] tracking-widest text-yellow-500/40 uppercase">
          <span>Latency: 42ms</span>
          <span>Status: Secure</span>
        </div>
      </header>

      <main className="flex-1 relative flex items-center justify-center">
        {/* Left Side Telemetry */}
        <div className="absolute left-8 top-8 bottom-8 flex flex-col gap-6 z-10"><StatusPanel status={status} history={statusHistory} /></div>
        
        {/* Right Side Widgets */}
        <div className="absolute right-8 top-8 bottom-8 flex flex-col gap-6 z-10 items-end">
          <CapabilitiesWidget onCapabilityClick={handleCapability} isWakeEnabled={state === JarvisState.LISTENING} />
          <TerminalWidget logs={logs} />
        </div>

        {/* Central Hub */}
        <div className="relative flex flex-col items-center gap-8">
          <ArcReactor state={state} onClick={toggleSession} />
          <WaveVisualizer state={state} />
        </div>
      </main>

      {/* Loading Overlay for Veo */}
      {isVideoLoading && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-xl flex flex-col items-center justify-center">
          <div className="w-24 h-24 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin mb-6"></div>
          <div className="text-yellow-500 text-xs tracking-[0.5em] animate-pulse">SYNTHESIZING NEURAL BRIEFING...</div>
        </div>
      )}

      {showVideo && briefingUrl && <VideoModal url={briefingUrl} onClose={() => setShowVideo(false)} />}

      <footer className="relative z-10 px-8 py-3 bg-slate-950/90 border-t border-yellow-500/10 flex justify-between items-center text-[8px] tracking-[0.2em] text-yellow-500/40 uppercase">
        <div className="flex gap-6"><span>Uplink: {state !== JarvisState.IDLE ? 'Active' : 'Standby'}</span></div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => window.aistudio?.openSelectKey?.()}
            className="hover:text-yellow-400 transition-colors"
          >
            UPDATE NEURAL KEY
          </button>
          <span>© 2024 KEVIN TECH STUDIOS.</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
