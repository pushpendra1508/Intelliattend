import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Camera, 
  MapPin, 
  Bluetooth, 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Wifi,
  Clock,
  User,
  Smartphone,
  AlertTriangle,
  BookOpen
} from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from "sonner@2.0.3";

interface MarkAttendancePageProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  onBack: () => void;
  sessionData?: {
    className: string;
    sessionId: string;
    teacher: string;
    startTime: string;
  };
}

interface SystemStatus {
  camera: 'checking' | 'ready' | 'error';
  gps: 'checking' | 'ready' | 'error';
  bluetooth: 'checking' | 'ready' | 'error';
}

export function MarkAttendancePage({ user, onBack, sessionData }: MarkAttendancePageProps) {
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    camera: 'checking',
    gps: 'checking',
    bluetooth: 'checking'
  });
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureStep, setCaptureStep] = useState<'ready' | 'positioning' | 'capturing' | 'verifying' | 'success' | 'failed'>('ready');
  const [currentPrompt, setCurrentPrompt] = useState('Position your face within the oval');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Initialize camera and check system status
    initializeCamera();
    checkSystemStatus();
  }, []);

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setSystemStatus(prev => ({ ...prev, camera: 'ready' }));
    } catch (error) {
      setSystemStatus(prev => ({ ...prev, camera: 'error' }));
      toast.error('Camera access denied. Please enable camera permissions.');
    }
  };

  const checkSystemStatus = async () => {
    // Check GPS
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => setSystemStatus(prev => ({ ...prev, gps: 'ready' })),
        () => setSystemStatus(prev => ({ ...prev, gps: 'error' }))
      );
    }

    // Check Bluetooth (simulated)
    setTimeout(() => {
      setSystemStatus(prev => ({ ...prev, bluetooth: 'ready' }));
    }, 1500);
  };

  const handleCapture = async () => {
    if (systemStatus.camera !== 'ready' || systemStatus.gps !== 'ready') {
      toast.error('System not ready. Please ensure camera and location are enabled.');
      return;
    }

    setIsCapturing(true);
    setCaptureStep('positioning');
    setCurrentPrompt('Hold still...');

    try {
      // Get current location
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });

      // Simulate the capture process
      const steps = [
        { step: 'positioning', prompt: 'Hold still...', duration: 1500 },
        { step: 'capturing', prompt: 'Smile naturally', duration: 1000 },
        { step: 'verifying', prompt: 'Verifying identity...', duration: 2000 }
      ];

      for (const { step, prompt, duration } of steps) {
        setCaptureStep(step as any);
        setCurrentPrompt(prompt);
        await new Promise(resolve => setTimeout(resolve, duration));
      }

      // Capture image from video
      if (videoRef.current && canvasRef.current) {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        const ctx = canvas.getContext('2d');
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx?.drawImage(video, 0, 0);
        
        const faceImage = canvas.toDataURL('image/jpeg', 0.8);
        
        // Call backend API to mark attendance
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/attendance/mark', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            sessionId: sessionData?.sessionId,
            location: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            },
            faceRecognitionData: {
              confidence: 0.95,
              faceImage: faceImage
            }
          })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setCaptureStep('success');
          setCurrentPrompt('Attendance marked successfully!');
          toast.success('Attendance marked successfully!');
          
          setTimeout(() => {
            onBack();
          }, 2000);
        } else {
          throw new Error(result.message || 'Failed to mark attendance');
        }
      } else {
        throw new Error('Camera not available');
      }
    } catch (error: any) {
      console.error('Attendance marking error:', error);
      setCaptureStep('failed');
      setCurrentPrompt('Verification failed. Please try again.');
      toast.error(error.message || 'Face verification failed. Please try again.');
      setIsCapturing(false);
    }
  };

  const getStatusIcon = (status: 'checking' | 'ready' | 'error') => {
    switch (status) {
      case 'checking':
        return <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />;
      case 'ready':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-400" />;
    }
  };

  const getStatusColor = (status: 'checking' | 'ready' | 'error') => {
    switch (status) {
      case 'checking':
        return 'bg-yellow-500/20 border-yellow-500/40';
      case 'ready':
        return 'bg-green-500/20 border-green-500/40';
      case 'error':
        return 'bg-red-500/20 border-red-500/40';
    }
  };

  const allSystemsReady = Object.values(systemStatus).every(status => status === 'ready');

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1701120285820-976b36f4e5a4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYWNlJTIwcmVjb2duaXRpb24lMjBjYW1lcmElMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc1ODIxOTczNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="Face recognition technology"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-blue-900/90 to-purple-900/95" />
      </div>

      {/* Session Information Header */}
      {sessionData && (
        <div className="relative z-20 bg-white/10 backdrop-blur-lg border-b border-white/20">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white font-['Poppins']">
                    {sessionData.title || 'Marking Attendance'}
                  </h1>
                  <p className="text-green-200 font-['Inter']">
                    {sessionData.course} • {sessionData.subject} • Teacher: {sessionData.teacher}
                  </p>
                </div>
              </div>
              <Button
                onClick={onBack}
                variant="ghost"
                className="text-white hover:bg-white/10"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="relative z-20 bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="text-white hover:bg-white/10 p-2"
                disabled={isCapturing}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-white font-['Poppins']">Mark Attendance</h1>
                <p className="text-sm text-blue-200 font-['Inter']">
                  {sessionData?.className || 'Current Session'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <Clock className="w-3 h-3 mr-1" />
                {new Date().toLocaleTimeString()}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-6">
        {/* Camera View */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative w-full max-w-md"
        >
          <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20 overflow-hidden">
            <CardContent className="p-0 relative">
              {/* Video Element */}
              <div className="relative aspect-[3/4] bg-black/50 flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                
                {/* Face Outline */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    className="w-64 h-80 border-2 border-dashed border-white/50 rounded-full"
                    animate={captureStep === 'capturing' ? {
                      borderColor: ['rgba(255,255,255,0.5)', '#4A4AFF', 'rgba(255,255,255,0.5)'],
                      scale: [1, 1.05, 1]
                    } : {}}
                    transition={{ duration: 0.5, repeat: captureStep === 'capturing' ? Infinity : 0 }}
                  />
                </div>

                {/* Status Overlay */}
                {captureStep === 'success' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-green-500/20 flex items-center justify-center"
                  >
                    <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-12 h-12 text-white" />
                    </div>
                  </motion.div>
                )}

                {captureStep === 'failed' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-red-500/20 flex items-center justify-center"
                  >
                    <div className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center">
                      <XCircle className="w-12 h-12 text-white" />
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Current Prompt */}
              <motion.div
                key={currentPrompt}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-lg p-4 text-center"
              >
                <p className="text-white font-medium font-['Inter']">{currentPrompt}</p>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        {/* System Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 w-full max-w-md"
        >
          <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 font-['Poppins']">System Status</h3>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className={`p-4 rounded-xl border ${getStatusColor(systemStatus.camera)} text-center`}>
                  <div className="flex items-center justify-center mb-2">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm text-white font-['Inter'] mb-2">Camera</p>
                  <div className="flex justify-center">
                    {getStatusIcon(systemStatus.camera)}
                  </div>
                </div>

                <div className={`p-4 rounded-xl border ${getStatusColor(systemStatus.gps)} text-center`}>
                  <div className="flex items-center justify-center mb-2">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm text-white font-['Inter'] mb-2">Location</p>
                  <div className="flex justify-center">
                    {getStatusIcon(systemStatus.gps)}
                  </div>
                </div>

                <div className={`p-4 rounded-xl border ${getStatusColor(systemStatus.bluetooth)} text-center`}>
                  <div className="flex items-center justify-center mb-2">
                    <Bluetooth className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm text-white font-['Inter'] mb-2">Bluetooth</p>
                  <div className="flex justify-center">
                    {getStatusIcon(systemStatus.bluetooth)}
                  </div>
                </div>
              </div>

              {/* Capture Button */}
              <motion.div
                whileHover={allSystemsReady && !isCapturing ? { scale: 1.02 } : {}}
                whileTap={allSystemsReady && !isCapturing ? { scale: 0.98 } : {}}
              >
                <Button
                  onClick={handleCapture}
                  disabled={!allSystemsReady || isCapturing || captureStep === 'success'}
                  className={`w-full h-14 rounded-xl font-semibold font-['Inter'] shadow-2xl transition-all duration-300 ${
                    captureStep === 'success'
                      ? 'bg-green-500 hover:bg-green-600 text-white'
                      : captureStep === 'failed'
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : allSystemsReady
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
                      : 'bg-gray-500 text-gray-300 cursor-not-allowed'
                  }`}
                >
                  {isCapturing ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processing...</span>
                    </div>
                  ) : captureStep === 'success' ? (
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5" />
                      <span>Attendance Marked!</span>
                    </div>
                  ) : captureStep === 'failed' ? (
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-5 h-5" />
                      <span>Try Again</span>
                    </div>
                  ) : allSystemsReady ? (
                    <div className="flex items-center space-x-2">
                      <Camera className="w-5 h-5" />
                      <span>Capture Photo</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin" />
                      <span>Checking Systems...</span>
                    </div>
                  )}
                </Button>
              </motion.div>

              {/* Instructions */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-4 p-3 bg-blue-500/20 rounded-xl border border-blue-500/30"
              >
                <div className="flex items-start space-x-2">
                  <Smartphone className="w-4 h-4 text-blue-300 mt-0.5" />
                  <div className="text-sm text-blue-200 font-['Inter']">
                    <p className="font-medium mb-1">Instructions:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• Position your face within the oval guide</li>
                      <li>• Ensure good lighting on your face</li>
                      <li>• Stay still when prompted</li>
                      <li>• Keep your eyes open and look at the camera</li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Hidden Canvas for Photo Capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}