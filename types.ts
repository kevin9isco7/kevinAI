
export enum JarvisState {
  IDLE = 'IDLE',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
  ERROR = 'ERROR'
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'system' | 'user' | 'jarvis';
  message: string;
}

export interface SystemStatus {
  cpu: number;
  memory: number;
  network: number;
  uptime: string;
}
