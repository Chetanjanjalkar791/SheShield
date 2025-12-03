import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocationData, LocationError, watchLocation, stopWatchingLocation, reverseGeocode } from '../services/location';

interface LocationContextType {
  location: LocationData | null;
  address: string | null;
  error: LocationError | null;
  loading: boolean;
  isWatching: boolean;
  startWatching: () => void;
  stopWatching: () => void;
  requestPermission: () => Promise<boolean>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [error, setError] = useState<LocationError | null>(null);
  const [loading, setLoading] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);

  // Reverse geocode location to get address
  const updateAddress = useCallback(async (lat: number, lon: number) => {
    try {
      const addr = await reverseGeocode(lat, lon);
      setAddress(addr);
    } catch (err) {
      console.error('Failed to get address:', err);
      setAddress(`${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    }
  }, []);

  // Start watching location
  const startWatching = useCallback(() => {
    if (isWatching) return;
    
    setLoading(true);
    setError(null);

    const id = watchLocation(
      (loc) => {
        setLocation(loc);
        setLoading(false);
        updateAddress(loc.latitude, loc.longitude);
      },
      (err) => {
        setError(err);
        setLoading(false);
        console.error('Location watch error:', err);
      },
      { highAccuracy: true }
    );

    setWatchId(id);
    setIsWatching(true);
  }, [isWatching, updateAddress]);

  // Stop watching location
  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      stopWatchingLocation(watchId);
      setWatchId(null);
      setIsWatching(false);
    }
  }, [watchId]);

  // Request permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      if (result.state === 'denied') {
        setError({
          code: 'PERMISSION_DENIED',
          message: 'Location permission denied. Please enable it in settings.'
        });
        return false;
      }
      return true;
    } catch (err) {
      console.log('Permission query not supported, attempting to get location...');
      return true;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        stopWatchingLocation(watchId);
      }
    };
  }, [watchId]);

  const value: LocationContextType = {
    location,
    address,
    error,
    loading,
    isWatching,
    startWatching,
    stopWatching,
    requestPermission
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = (): LocationContextType => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within LocationProvider');
  }
  return context;
};
