import { useState, useEffect } from 'react';
import apiService from '../services/api';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  address?: string;
}

interface LocationError {
  code: number;
  message: string;
}

export const useLocation = () => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<LocationError | null>(null);
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = (): Promise<LocationData> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject({
          code: 0,
          message: 'Geolocation is not supported by this browser'
        });
        return;
      }

      setLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const locationData: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          };

          try {
            // Get address from coordinates
            const geocodeResponse = await apiService.geocodeLocation(
              locationData.latitude,
              locationData.longitude
            );
            
            if (geocodeResponse.success) {
              locationData.address = geocodeResponse.data.address;
            }
          } catch (geocodeError) {
            console.warn('Geocoding failed:', geocodeError);
          }

          setLocation(locationData);
          setLoading(false);
          resolve(locationData);
        },
        (error) => {
          const locationError: LocationError = {
            code: error.code,
            message: error.message
          };
          
          setError(locationError);
          setLoading(false);
          reject(locationError);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  };

  const verifyLocation = async (sessionId: string, locationData: LocationData) => {
    try {
      const response = await apiService.verifyLocation({
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        sessionId
      });
      return response.data;
    } catch (error) {
      console.error('Location verification failed:', error);
      throw error;
    }
  };

  const getLocationFromAddress = async (address: string) => {
    try {
      const response = await apiService.reverseGeocode(address);
      return response.data;
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      throw error;
    }
  };

  return {
    location,
    error,
    loading,
    getCurrentLocation,
    verifyLocation,
    getLocationFromAddress
  };
};
