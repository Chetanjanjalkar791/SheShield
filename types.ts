export enum AppView {
  DASHBOARD = 'DASHBOARD',
  MAP = 'MAP',
  FAKE_CALL = 'FAKE_CALL',
  CONTACTS = 'CONTACTS',
  AI_CHAT = 'AI_CHAT',
  DOCS = 'DOCS'
}

export interface Guardian {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface IncidentLog {
  id: string;
  timestamp: Date;
  location: { lat: number; lng: number };
  type: 'SOS_TRIGGER' | 'FALL_DETECTED' | 'VOICE_TRIGGER';
  audioUrl?: string;
}

export enum SafetyStatus {
  SAFE = 'SAFE',
  CAUTION = 'CAUTION',
  DANGER = 'DANGER'
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}
