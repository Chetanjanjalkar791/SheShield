import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface Guardian {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

interface GuardianContextType {
  guardians: Guardian[];
  addGuardian: (guardian: Omit<Guardian, 'id'>) => void;
  updateGuardian: (id: string, guardian: Omit<Guardian, 'id'>) => void;
  deleteGuardian: (id: string) => void;
  getGuardian: (id: string) => Guardian | undefined;
}

const GuardianContext = createContext<GuardianContextType | undefined>(undefined);

const STORAGE_KEY = 'sheshield_guardians';

const DEFAULT_GUARDIANS: Guardian[] = [
  { id: '1', name: 'Mom', phone: '+91 98765 43210', relation: 'Parent' },
  { id: '2', name: 'John (Partner)', phone: '+91 98765 43211', relation: 'Spouse' },
  { id: '3', name: 'Sarah (Roommate)', phone: '+91 98765 43212', relation: 'Friend' },
];

export const GuardianProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load guardians from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setGuardians(JSON.parse(stored));
      } else {
        // Initialize with defaults on first load
        setGuardians(DEFAULT_GUARDIANS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_GUARDIANS));
      }
    } catch (error) {
      console.error('Failed to load guardians:', error);
      setGuardians(DEFAULT_GUARDIANS);
    }
    setIsLoaded(true);
  }, []);

  // Save guardians to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(guardians));
      } catch (error) {
        console.error('Failed to save guardians:', error);
      }
    }
  }, [guardians, isLoaded]);

  const addGuardian = useCallback((guardian: Omit<Guardian, 'id'>) => {
    const newGuardian: Guardian = {
      ...guardian,
      id: Date.now().toString()
    };
    setGuardians(prev => [...prev, newGuardian]);
  }, []);

  const updateGuardian = useCallback((id: string, guardian: Omit<Guardian, 'id'>) => {
    setGuardians(prev =>
      prev.map(g => (g.id === id ? { ...g, ...guardian } : g))
    );
  }, []);

  const deleteGuardian = useCallback((id: string) => {
    setGuardians(prev => prev.filter(g => g.id !== id));
  }, []);

  const getGuardian = useCallback((id: string) => {
    return guardians.find(g => g.id === id);
  }, [guardians]);

  const value: GuardianContextType = {
    guardians,
    addGuardian,
    updateGuardian,
    deleteGuardian,
    getGuardian
  };

  return (
    <GuardianContext.Provider value={value}>
      {children}
    </GuardianContext.Provider>
  );
};

export const useGuardians = (): GuardianContextType => {
  const context = useContext(GuardianContext);
  if (!context) {
    throw new Error('useGuardians must be used within GuardianProvider');
  }
  return context;
};
