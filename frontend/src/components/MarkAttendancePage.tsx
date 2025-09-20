import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Camera, MapPin, CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { useFaceRecognition } from '../hooks/useFaceRecognition';
import { useLocation } from '../hooks/useLocation';
import { useAuth } from '../hooks/useAuth';
import apiService from '../services/api';
import { toast } from 'sonner';

interface Session {
  _id: string;
  title: string;
  course: string;
  subject: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  location: {
    type: 'physical' | 'online' | 'hybrid';
    address?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
    radius?: number;
  };
  meetDetails?: {
    link?: string;
    meetingId?: string;
    passcode?: string;
  };
}

interface MarkAttendancePageProps {
  session: Session;
  onAttendanceMarked?: () => void;
  onClose?: () => void;
}

export const MarkAttendancePage: React.FC<MarkAttendancePageProps> = ({
  session,
  onAttendanceMarked,
  onClose
}) => {
  const { user } = useAuth();
  const { captureImage, registerFace, verifyAttendance, loading: faceLoading, error: faceError } = useFaceRecognition();
  const { getCurrentLocation, verifyLocation, loading: locationLoading, error: locationError } = useLocation();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [attendanceStatus, setAttendanceStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [locationData, setLocationData] = useState<any>(null);
  const [locationVerified, setLocationVerified] = useState(false);
  const [faceVerified, setFaceVerified] = useState(false);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsCameraActive(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;

    try {
      const imageDataUrl = await captureImage(videoRef.current);
      setCapturedImage(imageDataUrl);
      stopCamera();
    } catch (error) {
      console.error('Error capturing photo:', error);
      toast.error('Failed to capture photo');
    }
  };

  const verifyLocationAndFace = async () => {
    if (!capturedImage || !user) return;

    setAttendanceStatus('verifying');

    try {
      // Get current location
      const currentLocation = await getCurrentLocation();
      setLocationData(currentLocation);

      // Verify location if it's a physical session
      if (session.location.type === 'physical' && session.location.coordinates) {
        const locationVerification = await verifyLocation(session._id, currentLocation);
        setLocationVerified(locationVerification.verified);
        
        if (!locationVerification.verified) {
          toast.error(`You are ${locationVerification.distance}m away from the session location. Please move closer.`);
          setAttendanceStatus('error');
          return;
        }
      } else {
        setLocationVerified(true);
      }

      // Verify face recognition
      const faceVerification = await verifyAttendance(
        capturedImage,
        session._id,
        user._id,
        currentLocation
      );

      setFaceVerified(faceVerification.success);
      setVerificationResult(faceVerification);

      if (!faceVerification.success) {
        toast.error(faceVerification.message || 'Face verification failed');
        setAttendanceStatus('error');
        return;
      }

      // Mark attendance
      await markAttendance(currentLocation, faceVerification);

    } catch (error: any) {
      console.error('Verification error:', error);
      toast.error(error.message || 'Verification failed');
      setAttendanceStatus('error');
    }
  };

  const markAttendance = async (location: any, faceData: any) => {
    try {
      const attendanceData = {
        sessionId: session._id,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          address: location.address,
          accuracy: location.accuracy
        },
        faceRecognitionData: {
          confidence: faceData.confidence,
          faceImage: faceData.faceImage,
          verified: faceData.success
        }
      };

      await apiService.markAttendance(attendanceData);
      
      setAttendanceStatus('success');
      toast.success('Attendance marked successfully!');
      
      if (onAttendanceMarked) {
        onAttendanceMarked();
      }
    } catch (error: any) {
      console.error('Error marking attendance:', error);
      toast.error(error.message || 'Failed to mark attendance');
      setAttendanceStatus('error');
    }
  };

  const resetProcess = () => {
    setCapturedImage(null);
    setAttendanceStatus('idle');
    setVerificationResult(null);
    setLocationData(null);
    setLocationVerified(false);
    setFaceVerified(false);
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Mark Attendance
            </CardTitle>
            <CardDescription>
              {session.title} - {session.course}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <h3 className="font-semibold text-sm text-gray-600 mb-2">Session Details</h3>
                <p className="text-sm"><strong>Date:</strong> {formatDate(session.scheduledDate)}</p>
                <p className="text-sm"><strong>Time:</strong> {formatTime(session.startTime)} - {formatTime(session.endTime)}</p>
                <p className="text-sm"><strong>Subject:</strong> {session.subject}</p>
                {session.location.type === 'physical' && session.location.address && (
                  <p className="text-sm"><strong>Location:</strong> {session.location.address}</p>
                )}
                {session.location.type === 'online' && session.meetDetails?.link && (
                  <p className="text-sm"><strong>Meeting:</strong> {session.meetDetails.link}</p>
                )}
              </div>
              
              <div>
                <h3 className="font-semibold text-sm text-gray-600 mb-2">Verification Status</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {locationVerified ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : locationData ? (
                      <XCircle className="h-4 w-4 text-red-500" />
                    ) : (
                      <div className="h-4 w-4 border-2 border-gray-300 rounded-full" />
                    )}
                    <span className="text-sm">
                      Location {locationVerified ? 'Verified' : locationData ? 'Failed' : 'Pending'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {faceVerified ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : verificationResult && !faceVerified ? (
                      <XCircle className="h-4 w-4 text-red-500" />
                    ) : (
                      <div className="h-4 w-4 border-2 border-gray-300 rounded-full" />
                    )}
                    <span className="text-sm">
                      Face Recognition {faceVerified ? 'Verified' : verificationResult && !faceVerified ? 'Failed' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {attendanceStatus === 'success' && (
              <Alert className="mb-4">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Attendance marked successfully! You can now close this window.
                </AlertDescription>
              </Alert>
            )}

            {attendanceStatus === 'error' && (
              <Alert variant="destructive" className="mb-4">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  Attendance marking failed. Please try again.
                </AlertDescription>
              </Alert>
            )}

            {!capturedImage ? (
              <div className="space-y-4">
                {!isCameraActive ? (
                  <div className="text-center py-8">
                    <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">Click to start camera for face verification</p>
                    <Button onClick={startCamera} className="w-full">
                      <Camera className="h-4 w-4 mr-2" />
                      Start Camera
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-64 object-cover rounded-lg border"
                      />
                      <canvas ref={canvasRef} className="hidden" />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={capturePhoto} className="flex-1">
                        <Camera className="h-4 w-4 mr-2" />
                        Capture Photo
                      </Button>
                      <Button onClick={stopCamera} variant="outline">
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <img
                    src={capturedImage}
                    alt="Captured face"
                    className="w-full h-64 object-cover rounded-lg border"
                  />
                  {verificationResult?.faceImage && (
                    <img
                      src={`data:image/jpeg;base64,${verificationResult.faceImage}`}
                      alt="Face verification result"
                      className="absolute top-2 right-2 w-20 h-20 object-cover rounded border-2 border-green-500"
                    />
                  )}
                </div>

                {verificationResult && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Verification Results</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Confidence:</span>
                        <Badge variant={verificationResult.confidence > 0.7 ? 'default' : 'destructive'}>
                          {Math.round(verificationResult.confidence * 100)}%
                        </Badge>
                      </div>
                      <div>
                        <span className="text-gray-600">Status:</span>
                        <Badge variant={verificationResult.success ? 'default' : 'destructive'}>
                          {verificationResult.success ? 'Verified' : 'Failed'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {attendanceStatus === 'idle' && (
                    <Button 
                      onClick={verifyLocationAndFace} 
                      disabled={faceLoading || locationLoading}
                      className="flex-1"
                    >
                      {(faceLoading || locationLoading) && (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      )}
                      Verify & Mark Attendance
                    </Button>
                  )}
                  
                  {attendanceStatus === 'success' && onClose && (
                    <Button onClick={onClose} className="flex-1">
                      Close
                    </Button>
                  )}
                  
                  {(attendanceStatus === 'error' || attendanceStatus === 'idle') && (
                    <Button onClick={resetProcess} variant="outline">
                      Retry
                    </Button>
                  )}
                </div>
              </div>
            )}

            {locationData && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location Information
                </h4>
                <p className="text-sm text-gray-600">
                  {locationData.address || 'Address not available'}
                </p>
                <p className="text-xs text-gray-500">
                  Accuracy: {locationData.accuracy ? `${Math.round(locationData.accuracy)}m` : 'Unknown'}
                </p>
              </div>
            )}

            {(faceError || locationError) && (
              <Alert variant="destructive" className="mt-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {faceError || locationError}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};