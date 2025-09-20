import { useState } from 'react';
import apiService from '../services/api';

interface FaceRecognitionResult {
  success: boolean;
  userId?: string;
  name?: string;
  confidence?: number;
  faceImage?: string;
  message?: string;
}

interface FaceRegistrationResult {
  success: boolean;
  faceId?: string;
  confidence?: number;
  message?: string;
}

export const useFaceRecognition = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const captureImage = async (videoElement: HTMLVideoElement): Promise<string> => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) {
      throw new Error('Could not get canvas context');
    }

    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    
    context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    
    return canvas.toDataURL('image/jpeg', 0.8);
  };

  const registerFace = async (
    imageDataUrl: string,
    userId: string,
    name: string
  ): Promise<FaceRegistrationResult> => {
    try {
      setLoading(true);
      setError(null);

      // Convert data URL to blob
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();
      
      const formData = new FormData();
      formData.append('faceImage', blob, 'face.jpg');
      formData.append('userId', userId);
      formData.append('name', name);

      const result = await apiService.registerFace(formData);
      return result.data;
    } catch (error: any) {
      const errorMessage = error.message || 'Face registration failed';
      setError(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const recognizeFace = async (
    imageDataUrl: string,
    sessionId?: string
  ): Promise<FaceRecognitionResult> => {
    try {
      setLoading(true);
      setError(null);

      // Convert data URL to blob
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();
      
      const formData = new FormData();
      formData.append('faceImage', blob, 'face.jpg');
      if (sessionId) {
        formData.append('sessionId', sessionId);
      }

      const result = await apiService.recognizeFace(formData);
      return result.data;
    } catch (error: any) {
      const errorMessage = error.message || 'Face recognition failed';
      setError(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const verifyAttendance = async (
    imageDataUrl: string,
    sessionId: string,
    userId: string,
    location?: any
  ): Promise<FaceRecognitionResult> => {
    try {
      setLoading(true);
      setError(null);

      // Convert data URL to blob
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();
      
      const formData = new FormData();
      formData.append('faceImage', blob, 'face.jpg');
      formData.append('sessionId', sessionId);
      formData.append('userId', userId);
      if (location) {
        formData.append('location', JSON.stringify(location));
      }

      const result = await apiService.verifyAttendance(formData);
      return result.data;
    } catch (error: any) {
      const errorMessage = error.message || 'Attendance verification failed';
      setError(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const checkServiceStatus = async (): Promise<boolean> => {
    try {
      const response = await apiService.getFaceRecognitionStatus();
      return response.success && response.data.status === 'online';
    } catch (error) {
      console.error('Face recognition service status check failed:', error);
      return false;
    }
  };

  return {
    loading,
    error,
    captureImage,
    registerFace,
    recognizeFace,
    verifyAttendance,
    checkServiceStatus
  };
};
