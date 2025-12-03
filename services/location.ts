// Geolocation Service for Live Location Tracking

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number; // in meters
  timestamp: number;
  address?: string; // Reverse geocoding result
}

export interface LocationError {
  code: 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNKNOWN';
  message: string;
}

/**
 * Get current location once
 */
export const getCurrentLocation = (): Promise<LocationData> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: 'UNKNOWN',
        message: 'Geolocation not supported on this device'
      } as LocationError);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        resolve({
          latitude,
          longitude,
          accuracy,
          timestamp: Date.now()
        });
      },
      (error) => {
        const errorMap: Record<number, LocationError['code']> = {
          1: 'PERMISSION_DENIED',
          2: 'POSITION_UNAVAILABLE',
          3: 'TIMEOUT'
        };
        reject({
          code: errorMap[error.code] || 'UNKNOWN',
          message: error.message
        } as LocationError);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
};

/**
 * Watch location continuously
 */
export const watchLocation = (
  onSuccess: (location: LocationData) => void,
  onError: (error: LocationError) => void,
  options?: {
    highAccuracy?: boolean;
    updateInterval?: number;
  }
): number => {
  if (!navigator.geolocation) {
    onError({
      code: 'UNKNOWN',
      message: 'Geolocation not supported on this device'
    });
    return 0;
  }

  return navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude, accuracy } = position.coords;
      onSuccess({
        latitude,
        longitude,
        accuracy,
        timestamp: Date.now()
      });
    },
    (error) => {
      const errorMap: Record<number, LocationError['code']> = {
        1: 'PERMISSION_DENIED',
        2: 'POSITION_UNAVAILABLE',
        3: 'TIMEOUT'
      };
      onError({
        code: errorMap[error.code] || 'UNKNOWN',
        message: error.message
      } as LocationError);
    },
    {
      enableHighAccuracy: options?.highAccuracy ?? true,
      timeout: 10000,
      maximumAge: options?.updateInterval ?? 0
    }
  );
};

/**
 * Stop watching location
 */
export const stopWatchingLocation = (watchId: number): void => {
  if (navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
};

/**
 * Reverse geocode coordinates to get address (using Open Street Map's Nominatim)
 */
export const reverseGeocode = async (
  latitude: number,
  longitude: number
): Promise<string> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );
    const data = await response.json();
    
    // Extract address components
    const address = data.address;
    const parts = [];
    
    if (address.road) parts.push(address.road);
    if (address.residential) parts.push(address.residential);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    
    return parts.join(', ') || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }
};

/**
 * Generate Google Maps URL for sharing location
 */
export const generateLocationShareURL = (
  latitude: number,
  longitude: number
): string => {
  return `https://www.google.com/maps/search/${latitude},${longitude}/@${latitude},${longitude},15z`;
};

/**
 * Generate WhatsApp location message
 */
export const generateWhatsAppLocationMessage = (
  latitude: number,
  longitude: number,
  address: string
): string => {
  const url = generateLocationShareURL(latitude, longitude);
  return encodeURIComponent(
    `🚨 EMERGENCY: My current location is ${address}\n\nGPS: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}\n\nView on map: ${url}`
  );
};
