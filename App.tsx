import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { FakeCallScreen } from './components/FakeCallScreen';
import { Documentation } from './components/Documentation';
import { EditGuardians } from './components/EditGuardians';
import { AppView, ChatMessage } from './types';
import { APP_TAGLINES } from './constants';
import { getSafetyAdvice } from './services/gemini';
import { LocationProvider, useLocation } from './components/LocationContext';
import { GuardianProvider, useGuardians } from './components/GuardianContext';

// --- CUSTOM HOOKS FOR SENSORS & VOICE (Web Simulation) ---

const useWebSensors = (onTrigger: () => void) => {
  useEffect(() => {
    let lastX = 0, lastY = 0, lastZ = 0;
    const SHAKE_THRESHOLD = 25; // m/s^2 approx equivalent
    
    const handleMotion = (event: DeviceMotionEvent) => {
      if (!event.accelerationIncludingGravity) return;
      const { x, y, z } = event.accelerationIncludingGravity;
      if (x === null || y === null || z === null) return;

      const deltaX = Math.abs(x - lastX);
      const deltaY = Math.abs(y - lastY);
      const deltaZ = Math.abs(z - lastZ);

      if ((deltaX + deltaY + deltaZ) > SHAKE_THRESHOLD) {
         console.log("SHAKE DETECTED");
         onTrigger();
      }

      lastX = x; lastY = y; lastZ = z;
    };

    // Note: Most modern browsers require permission or HTTPS for this.
    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      window.addEventListener('devicemotion', handleMotion);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('devicemotion', handleMotion);
      }
    };
  }, [onTrigger]);
};

const useVoiceTrigger = (onTrigger: () => void) => {
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window)) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          const transcript = event.results[i][0].transcript.toLowerCase().trim();
          console.log("Heard:", transcript);
          if (transcript.includes('help') || transcript.includes('bachao') || transcript.includes('save me')) {
            onTrigger();
          }
        }
      }
    };

    recognition.start();
    setIsListening(true);

    return () => {
      recognition.stop();
    };
  }, [onTrigger]);

  return isListening;
};

// --- COMPONENT LOGIC ---

// Main Dashboard Component
const Dashboard: React.FC<{ triggerSOS: () => void; isListening: boolean; onEditGuardians: () => void }> = ({ triggerSOS, isListening, onEditGuardians }) => {
  const { location, address, loading, error, startWatching, isWatching } = useLocation();
  const { guardians } = useGuardians();

  useEffect(() => {
    if (!isWatching) {
      startWatching();
    }
  }, [isWatching, startWatching]);

  return (
    <div className="p-6 pb-24 space-y-6 overflow-y-auto h-full bg-gradient-to-b from-pink-50 to-white">
      <div className="text-center space-y-1 py-4">
        <h2 className="text-2xl font-semibold text-gray-800">Hello, Sarah</h2>
        <p className="text-sm text-gray-500 italic">"{APP_TAGLINES[0]}"</p>
      </div>

      {/* Live Location Display */}
      <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-4 space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-2">
            <span className="text-2xl">📍</span>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 text-sm">Live Location</h3>
              <p className="text-xs text-gray-600 mt-1">
                {loading ? 'Getting your location...' : address || 'Location unavailable'}
              </p>
              {location && (
                <p className="text-[10px] text-gray-500 mt-1">
                  Accuracy: {location.accuracy.toFixed(0)}m
                </p>
              )}
            </div>
          </div>
          {location && (
            <div className="flex items-center space-x-1 text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <span className="text-xs font-bold">LIVE</span>
              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
            </div>
          )}
        </div>
        {error && (
          <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
            {error.message}
          </div>
        )}
      </div>

      {/* SOS Button Area */}
      <div className="flex justify-center py-6 relative">
         <button 
           onClick={triggerSOS}
           className="w-48 h-48 rounded-full bg-gradient-to-b from-rose-500 to-rose-600 shadow-xl flex flex-col items-center justify-center text-white relative z-10 active:scale-95 transition-transform duration-200 sos-pulse border-4 border-rose-200"
         >
            <span className="text-4xl font-bold tracking-wider">SOS</span>
            <span className="text-xs font-medium uppercase mt-1 opacity-90">Hold 3s</span>
         </button>
      </div>

      {/* Active Monitors */}
      <div className="flex justify-center space-x-2">
         <div className={`px-3 py-1 rounded-full text-[10px] font-bold border flex items-center space-x-1 ${isListening ? 'bg-green-50 text-green-600 border-green-200' : 'bg-gray-50 text-gray-400'}`}>
            <span className={`${isListening ? 'animate-pulse' : ''}`}>🎙️</span>
            <span>Voice Guard: {isListening ? 'ON' : 'OFF'}</span>
         </div>
         <div className={`px-3 py-1 rounded-full text-[10px] font-bold border flex items-center space-x-1 ${isWatching ? 'bg-green-50 text-green-600 border-green-200' : 'bg-gray-50 text-gray-400'}`}>
            <span className={`${isWatching ? 'animate-pulse' : ''}`}>📍</span>
            <span>Location: {isWatching ? 'ON' : 'OFF'}</span>
         </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100 flex flex-col items-center space-y-2 active:bg-pink-50 transition">
          <span className="text-2xl">🏥</span>
          <span className="font-medium text-gray-700 text-sm">Nearby Hospital</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100 flex flex-col items-center space-y-2 active:bg-pink-50 transition">
          <span className="text-2xl">👮‍♀️</span>
          <span className="font-medium text-gray-700 text-sm">Police Station</span>
        </div>
      </div>

      {/* Guardians Preview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-gray-800">Trusted Contacts ({guardians.length})</h3>
          <button 
            onClick={onEditGuardians}
            className="text-xs text-pink-600 font-medium hover:text-pink-700 active:scale-95 transition"
          >
            Edit
          </button>
        </div>
        <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
          {guardians.length === 0 ? (
            <div className="flex flex-col items-center min-w-[60px] text-gray-400">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-300 mb-1 border-2 border-dashed border-gray-300">
                👥
              </div>
              <span className="text-[10px] text-gray-500 text-center">No contacts</span>
            </div>
          ) : (
            guardians.map(g => (
              <div key={g.id} className="flex flex-col items-center min-w-[60px]">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center text-white font-bold mb-1 border-2 border-white shadow-sm">
                  {g.name[0]?.toUpperCase()}
                </div>
                <span className="text-[10px] text-gray-600 truncate w-full text-center">{g.name}</span>
              </div>
            ))
          )}
          {guardians.length > 0 && (
            <div 
              onClick={onEditGuardians}
              className="flex flex-col items-center min-w-[60px] cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 mb-1 hover:border-pink-400 hover:text-pink-400 transition">
                +
              </div>
              <span className="text-[10px] text-gray-500">Add</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// AI Chat Component
const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', text: "Hi, I'm SheShield AI. I can assess the safety of your location or give you advice. Where are you?", sender: 'ai', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), text: input, sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const locationContext = "Downtown, Evening, Sparse crowd";
    const advice = await getSafetyAdvice(userMsg.text, locationContext);
    
    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      text: advice,
      sender: 'ai',
      timestamp: new Date()
    }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 text-sm ${
              m.sender === 'user' 
                ? 'bg-gradient-to-br from-pink-600 to-rose-600 text-white rounded-br-none' 
                : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-gray-400 text-center animate-pulse">Analyzing safety context...</div>}
      </div>
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex space-x-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Describe your situation..."
            className="flex-1 bg-gray-100 rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <button onClick={sendMessage} className="p-3 bg-pink-600 rounded-full text-white shadow-md">
            ➤
          </button>
        </div>
      </div>
    </div>
  );
};

// Map View Placeholder
const MapView: React.FC = () => (
  <div className="relative w-full h-full bg-gray-200 pb-20">
    <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
       <span className="text-6xl">🗺️</span>
    </div>
    <div className="absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
       <div className="w-16 h-16 bg-blue-500/20 rounded-full animate-ping absolute"></div>
       <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg relative z-10"></div>
       <div className="bg-white px-2 py-1 rounded shadow text-[10px] font-bold mt-1">You</div>
    </div>
    <div className="absolute bottom-1/3 right-1/4 flex flex-col items-center">
       <div className="text-2xl">⚠️</div>
       <div className="bg-red-50 text-red-600 px-2 py-1 rounded shadow text-[10px] border border-red-100">Poor Lighting</div>
    </div>
     <div className="absolute top-1/3 right-1/3 flex flex-col items-center">
       <div className="text-2xl">🛡️</div>
       <div className="bg-green-50 text-green-600 px-2 py-1 rounded shadow text-[10px] border border-green-100">Safe Zone</div>
    </div>
  </div>
);

// SOS Active Overlay with Detailed Status
const SOSActiveScreen: React.FC<{ onCancel: () => void }> = ({ onCancel }) => {
  const { location, address } = useLocation();
  const { guardians } = useGuardians();
  const [steps, setSteps] = useState({
    location: false,
    sms: false,
    recording: false
  });
  const [recordingTime, setRecordingTime] = useState(0);

  useEffect(() => {
    // Simulate instant activation sequence
    const t1 = setTimeout(() => setSteps(s => ({ ...s, location: true })), 1500);
    const t2 = setTimeout(() => setSteps(s => ({ ...s, sms: true })), 2500);
    // Recording starts immediately visually
    setSteps(s => ({ ...s, recording: true }));

    const recordInterval = setInterval(() => {
        setRecordingTime(t => t + 1);
    }, 1000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearInterval(recordInterval);
    };
  }, []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-[60] bg-rose-700 flex flex-col items-center justify-center text-white p-8 text-center animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-rose-600 animate-pulse"></div>
      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-xl animate-bounce">
            <span className="text-5xl">🚨</span>
        </div>
        
        <h1 className="text-4xl font-black mb-2">SOS ACTIVATED</h1>
        <p className="text-rose-100 font-medium mb-10">Help is on the way</p>

        <div className="space-y-4 w-full bg-rose-800/50 p-6 rounded-2xl backdrop-blur-sm border border-rose-500/30 shadow-inner">
            {/* Location Status */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                    <span className="text-2xl">📍</span>
                    <div className="flex flex-col items-start min-w-0 flex-1">
                        <span className="text-sm font-bold">Live Location Sharing</span>
                        <span className="text-[10px] text-rose-200 truncate w-full text-left">{address || 'Getting location...'}</span>
                        {location && <span className="text-[9px] text-rose-300">Accuracy: {location.accuracy.toFixed(0)}m</span>}
                    </div>
                </div>
                {steps.location && location ? (
                    <div className="flex items-center space-x-1 text-green-300 flex-shrink-0 ml-2">
                        <span className="text-xs font-bold">SHARED</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                ) : (
                    <span className="text-xs text-white animate-pulse bg-rose-500/50 px-2 py-0.5 rounded flex-shrink-0">Locating...</span>
                )}
            </div>

            {/* SMS Status */}
            <div className="flex items-center justify-between border-t border-rose-500/30 pt-4">
                <div className="flex items-center space-x-3">
                    <span className="text-2xl">💬</span>
                    <div className="flex flex-col items-start">
                        <span className="text-sm font-bold">Emergency SMS</span>
                        <span className="text-[10px] text-rose-200">To {guardians.length} Contact{guardians.length !== 1 ? 's' : ''}</span>
                    </div>
                </div>
                {steps.sms ? (
                    <div className="flex items-center space-x-1 text-green-300">
                        <span className="text-xs font-bold">SENT</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                ) : (
                    <span className="text-xs text-white animate-pulse bg-rose-500/50 px-2 py-0.5 rounded">Sending...</span>
                )}
            </div>

            {/* Recording Status */}
             <div className="flex items-center justify-between border-t border-rose-500/30 pt-4">
                <div className="flex items-center space-x-3">
                    <span className="text-2xl">🎙️</span>
                    <div className="flex flex-col items-start">
                        <span className="text-sm font-bold">Audio Evidence</span>
                        <span className="text-[10px] text-rose-200">Cloud Sync On</span>
                    </div>
                </div>
                <div className="flex items-center space-x-2 bg-black/20 px-3 py-1 rounded-full">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-mono font-bold tracking-widest">{formatTime(recordingTime)}</span>
                </div>
            </div>
        </div>

        <button onClick={onCancel} className="mt-12 bg-white text-rose-600 px-8 py-4 rounded-full font-bold shadow-xl active:scale-95 transition-transform flex items-center space-x-2 hover:bg-gray-50">
          <span className="text-xl">🚫</span>
          <span>I AM SAFE (CANCEL)</span>
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [sosActive, setSosActive] = useState(false);
  const [editGuardiansOpen, setEditGuardiansOpen] = useState(false);

  // Trigger Logic
  const handleTrigger = useCallback(() => {
    setSosActive(true);
    // In a real native app, this would also make a call or send SMS.
    console.log("SOS TRIGGERED!");
  }, []);

  // Initialize Web Simulations
  useWebSensors(handleTrigger);
  const isListening = useVoiceTrigger(handleTrigger);

  const renderContent = () => {
    if (currentView === AppView.FAKE_CALL) {
      return <FakeCallScreen onExit={() => setCurrentView(AppView.DASHBOARD)} />;
    }

    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-50 shadow-2xl overflow-hidden relative">
        <Header />
        <main className="flex-1 overflow-hidden relative">
          {currentView === AppView.DASHBOARD && <Dashboard triggerSOS={handleTrigger} isListening={isListening} onEditGuardians={() => setEditGuardiansOpen(true)} />}
          {currentView === AppView.MAP && <MapView />}
          {currentView === AppView.AI_CHAT && <AIChat />}
          {currentView === AppView.DOCS && <Documentation />}
        </main>
        <Navigation currentView={currentView} setView={setCurrentView} />
        {sosActive && <SOSActiveScreen onCancel={() => setSosActive(false)} />}
        {editGuardiansOpen && <EditGuardians onClose={() => setEditGuardiansOpen(false)} />}
      </div>
    );
  };

  return (
    <LocationProvider>
      <GuardianProvider>
        <div className="min-h-screen bg-gray-100 flex items-center justify-center font-sans">
          {renderContent()}
        </div>
      </GuardianProvider>
    </LocationProvider>
  );
}