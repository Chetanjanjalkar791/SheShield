import React from 'react';
import { AppView } from '../types';
import { COLORS } from '../constants';

interface NavigationProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const NavIcon: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full py-2 transition-colors ${active ? 'text-pink-700' : 'text-gray-400'}`}
  >
    <span className="text-xl mb-1">{icon}</span>
    <span className="text-[10px] font-medium uppercase tracking-wide">{label}</span>
  </button>
);

export const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
      <div className="flex justify-around items-center max-w-md mx-auto">
        <NavIcon 
          icon="🛡️" 
          label="Home" 
          active={currentView === AppView.DASHBOARD} 
          onClick={() => setView(AppView.DASHBOARD)} 
        />
        <NavIcon 
          icon="🗺️" 
          label="Map" 
          active={currentView === AppView.MAP} 
          onClick={() => setView(AppView.MAP)} 
        />
        <NavIcon 
          icon="📞" 
          label="Fake Call" 
          active={currentView === AppView.FAKE_CALL} 
          onClick={() => setView(AppView.FAKE_CALL)} 
        />
        <NavIcon 
          icon="🤖" 
          label="AI Aid" 
          active={currentView === AppView.AI_CHAT} 
          onClick={() => setView(AppView.AI_CHAT)} 
        />
         <NavIcon 
          icon="📝" 
          label="Docs" 
          active={currentView === AppView.DOCS} 
          onClick={() => setView(AppView.DOCS)} 
        />
      </div>
    </div>
  );
};
