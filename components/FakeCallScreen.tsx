import React, { useState, useEffect, useRef } from 'react';
import { COLORS } from '../constants';

interface FakeCallScreenProps {
  onExit: () => void;
}

type CallState = 'SETUP' | 'WAITING' | 'INCOMING' | 'ACTIVE';

export const FakeCallScreen: React.FC<FakeCallScreenProps> = ({ onExit }) => {
  const [callState, setCallState] = useState<CallState>('SETUP');
  const [timer, setTimer] = useState(0);
  const [callerName, setCallerName] = useState('Mom');
  const [delay, setDelay] = useState(0);
  
  // Timer for the active call duration
  useEffect(() => {
    let interval: number;
    if (callState === 'ACTIVE') {
      setTimer(0); // Always start from 0 when call becomes active
      interval = window.setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  // Timer for the scheduled trigger
  useEffect(() => {
    let timeout: number;
    if (callState === 'WAITING' && delay > 0) {
      timeout = window.setTimeout(() => {
        setCallState('INCOMING');
      }, delay * 1000);
    } else if (callState === 'WAITING' && delay === 0) {
       setCallState('INCOMING');
    }
    return () => clearTimeout(timeout);
  }, [callState, delay]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const startSchedule = (seconds: number) => {
    setDelay(seconds);
    setCallState('WAITING');
  };

  if (callState === 'SETUP') {
    return (
      <div className="flex flex-col h-full bg-gray-50 p-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800">Escape Tool</h2>
          <p className="text-gray-500">Schedule a fake call to exit uncomfortable situations.</p>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">Caller ID</label>
            <input 
              type="text" 
              value={callerName}
              onChange={(e) => setCallerName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-3 focus:ring-2 focus:ring-pink-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => startSchedule(0)} className="p-4 bg-red-50 text-red-600 rounded-xl font-semibold border border-red-100 hover:bg-red-100 transition">
              Now
            </button>
            <button onClick={() => startSchedule(10)} className="p-4 bg-white text-gray-700 rounded-xl font-semibold border border-gray-200 hover:bg-gray-50 transition">
              10 Seconds
            </button>
            <button onClick={() => startSchedule(30)} className="p-4 bg-white text-gray-700 rounded-xl font-semibold border border-gray-200 hover:bg-gray-50 transition">
              30 Seconds
            </button>
            <button onClick={() => startSchedule(60)} className="p-4 bg-white text-gray-700 rounded-xl font-semibold border border-gray-200 hover:bg-gray-50 transition">
              1 Minute
            </button>
          </div>
        </div>

        <button onClick={onExit} className="mt-auto w-full py-3 text-gray-500 font-medium">
          Cancel
        </button>
      </div>
    );
  }

  if (callState === 'WAITING') {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-black text-white">
        <p className="text-lg animate-pulse">Screen will turn dark...</p>
        <p className="text-sm text-gray-400 mt-2">Lock your phone or wait.</p>
        <button onClick={() => setCallState('SETUP')} className="mt-8 px-6 py-2 border border-gray-600 rounded-full text-sm">
          Cancel
        </button>
      </div>
    );
  }

  if (callState === 'INCOMING') {
    return (
      <div className="fixed inset-0 z-[100] bg-gray-900 flex flex-col items-center justify-between py-12 text-white bg-[url('https://images.unsplash.com/photo-1616055194165-226682705a61?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
        
        <div className="relative z-10 flex flex-col items-center mt-16">
          <div className="w-24 h-24 rounded-full bg-gray-200 mb-6 flex items-center justify-center overflow-hidden border-2 border-white/20 shadow-xl">
             <span className="text-4xl text-gray-500">👤</span>
          </div>
          <h2 className="text-4xl font-light tracking-tight">{callerName}</h2>
          <p className="text-lg text-white/80 mt-2">Mobile</p>
        </div>

        <div className="relative z-10 w-full px-12 pb-16">
          <div className="flex justify-between items-center max-w-sm mx-auto">
            <button 
              onClick={() => { setCallState('SETUP'); onExit(); }}
              className="flex flex-col items-center space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 9c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm7.9 6.1l-2.4-2.4c-.4-.4-1-.4-1.4 0l-1.3 1.3c-.2.2-.5.2-.7 0-1.1-1.1-2.1-2.1-3.2-3.2-.2-.2-.2-.5 0-.7l1.3-1.3c.4-.4.4-1 0-1.4l-2.4-2.4c-.4-.4-1-.4-1.4 0l-2.2 2.2c-.7.7-1.1 1.7-1.1 2.7 0 4.1 3.4 7.5 7.5 7.5 1 0 2-.4 2.7-1.1l2.2-2.2c.4-.4.4-1 0-1.4z" /></svg>
              </div>
              <span className="text-sm font-medium">Decline</span>
            </button>

            <button 
               onClick={() => setCallState('ACTIVE')}
               className="flex flex-col items-center space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center shadow-lg hover:bg-green-600 transition-colors animate-[bounce_1.5s_infinite]">
                 <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M20.1 15.1l-2.4-2.4c-.4-.4-1-.4-1.4 0l-1.3 1.3c-.2.2-.5.2-.7 0-1.1-1.1-2.1-2.1-3.2-3.2-.2-.2-.2-.5 0-.7l1.3-1.3c.4-.4.4-1 0-1.4l-2.4-2.4c-.4-.4-1-.4-1.4 0l-2.2 2.2c-.7.7-1.1 1.7-1.1 2.7 0 4.1 3.4 7.5 7.5 7.5 1 0 2-.4 2.7-1.1l2.2-2.2c.4-.4.4-1 0-1.4z"/></svg>
              </div>
              <span className="text-sm font-medium">Accept</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE STATE
  return (
    <div className="fixed inset-0 z-[100] bg-gray-900 flex flex-col items-center py-12 text-white">
       <div className="mt-16 flex flex-col items-center">
         <div className="w-24 h-24 rounded-full bg-gray-700 mb-6 flex items-center justify-center border border-white/10">
             <span className="text-4xl text-gray-400">👤</span>
         </div>
         <h2 className="text-3xl font-semibold">{callerName}</h2>
         <p className="text-xl text-white mt-2 font-normal tracking-wide">{formatTime(timer)}</p>
       </div>

       <div className="mt-auto grid grid-cols-3 gap-x-8 gap-y-8 px-12 mb-16 w-full max-w-md">
          {['Mute', 'Keypad', 'Speaker', 'Add Call', 'FaceTime', 'Contacts'].map((item, idx) => (
             <div key={item} className="flex flex-col items-center space-y-3">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${idx === 2 ? 'bg-white text-gray-900' : 'bg-gray-800/50 border border-white/10'}`}>
                   <span className="text-xl">{['🎙️', '#', '🔊', '➕', '📹', '📒'][idx]}</span>
                </div>
                <span className="text-xs font-medium text-gray-300">{item}</span>
             </div>
          ))}
       </div>

       <div className="mb-12">
          <button 
            onClick={() => { setCallState('SETUP'); onExit(); }}
            className="w-20 h-20 rounded-full bg-red-500 flex items-center justify-center shadow-lg hover:bg-red-600 transition"
          >
             <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path d="M12 9c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm7.9 6.1l-2.4-2.4c-.4-.4-1-.4-1.4 0l-1.3 1.3c-.2.2-.5.2-.7 0-1.1-1.1-2.1-2.1-3.2-3.2-.2-.2-.2-.5 0-.7l1.3-1.3c.4-.4.4-1 0-1.4l-2.4-2.4c-.4-.4-1-.4-1.4 0l-2.2 2.2c-.7.7-1.1 1.7-1.1 2.7 0 4.1 3.4 7.5 7.5 7.5 1 0 2-.4 2.7-1.1l2.2-2.2c.4-.4.4-1 0-1.4z" /></svg>
          </button>
       </div>
    </div>
  );
};