import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { 
  ArrowLeft, 
  MapPin, 
  Bluetooth, 
  Play, 
  Wifi, 
  Users, 
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from "sonner@2.0.3";

interface StartSessionPageProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  onBack: () => void;
  onStartSession: (sessionData: any) => void;
}

interface SystemStatus {
  gps: 'checking' | 'ready' | 'error';
  bluetooth: 'checking' | 'ready' | 'error';
}

export function StartSessionPage({ user, onBack, onStartSession }: StartSessionPageProps) {
  const [selectedClass, setSelectedClass] = useState('');
  const [sessionType, setSessionType] = useState<'offline' | 'online'>('offline');
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    gps: 'checking',
    bluetooth: 'checking'
  });
  const [isStarting, setIsStarting] = useState(false);

  const classes = [
    {
      id: 'ds_algo',
      name: 'Data Structures & Algorithms',
      students: 45,
      location: 'Room 301',
      schedule: 'MWF 10:00-11:30 AM'
    },
    {
      id: 'web_dev',
      name: 'Web Development Fundamentals',
      students: 38,
      location: 'Lab 204',
      schedule: 'TTh 2:00-3:30 PM'
    },
    {
      id: 'database',
      name: 'Database Management Systems',
      students: 52,
      location: 'Room 205',
      schedule: 'MWF 1:00-2:30 PM'
    }
  ];

  useEffect(() => {
    if (sessionType === 'offline') {
      checkSystemStatus();
    }
  }, [sessionType]);

  const checkSystemStatus = async () => {
    setSystemStatus({ gps: 'checking', bluetooth: 'checking' });
    
    // Check GPS
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => setSystemStatus(prev => ({ ...prev, gps: 'ready' })),
        () => setSystemStatus(prev => ({ ...prev, gps: 'error' }))
      );
    } else {
      setSystemStatus(prev => ({ ...prev, gps: 'error' }));
    }

    // Check Bluetooth (simulated)
    setTimeout(() => {
      setSystemStatus(prev => ({ ...prev, bluetooth: 'ready' }));
    }, 1500);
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

  const selectedClassData = classes.find(c => c.id === selectedClass);
  const canStartSession = selectedClass && (sessionType === 'online' || 
    (sessionType === 'offline' && systemStatus.gps === 'ready'));

  const handleStartSession = async () => {
    if (!canStartSession) return;

    setIsStarting(true);
    
    // Simulate session initialization
    await new Promise(resolve => setTimeout(resolve, 2000));

    const sessionData = {
      sessionId: `${selectedClass}_${Date.now()}`,
      className: selectedClassData?.name,
      classId: selectedClass,
      type: sessionType,
      startTime: new Date().toISOString(),
      students: selectedClassData?.students,
      location: selectedClassData?.location,
      teacher: user.name
    };

    toast.success(`${sessionType === 'offline' ? 'Offline' : 'Online'} session started successfully!`);
    onStartSession(sessionData);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1557734864-c78b6dfef1b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWFjaGVyJTIwY2xhc3Nyb29tJTIwbWFuYWdlbWVudHxlbnwxfHx8fDE3NTgyMTk4ODh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="Teacher classroom management"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-teal-900/90 to-cyan-900/95" />
      </div>

      {/* Header */}
      <header className="relative z-20 bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="text-white hover:bg-white/10 p-2"
                disabled={isStarting}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-white font-['Poppins']">Start Attendance Session</h1>
                <p className="text-sm text-teal-200 font-['Inter']">Configure and launch a new session</p>
              </div>
            </div>
            
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              <Clock className="w-3 h-3 mr-1" />
              {new Date().toLocaleTimeString()}
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 max-w-4xl mx-auto p-6">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Configuration Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* Class Selection */}
            <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
              <CardHeader>
                <CardTitle className="text-lg text-white font-['Poppins']">Select Class</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white">
                    <SelectValue placeholder="Choose a class to start session" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classItem) => (
                      <SelectItem key={classItem.id} value={classItem.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{classItem.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {classItem.students} students • {classItem.location}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedClassData && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-teal-500/20 rounded-xl border border-teal-500/30"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-teal-200 font-['Inter']">Students:</span>
                        <span className="text-white font-['Inter']">{selectedClassData.students}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-teal-200 font-['Inter']">Location:</span>
                        <span className="text-white font-['Inter']">{selectedClassData.location}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-teal-200 font-['Inter']">Schedule:</span>
                        <span className="text-white font-['Inter']">{selectedClassData.schedule}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>

            {/* Session Type */}
            <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
              <CardHeader>
                <CardTitle className="text-lg text-white font-['Poppins']">Session Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="offline" className="text-white font-['Inter']">Offline</Label>
                  </div>
                  <Switch
                    id="session-type"
                    checked={sessionType === 'online'}
                    onCheckedChange={(checked) => setSessionType(checked ? 'online' : 'offline')}
                    className="data-[state=checked]:bg-blue-500"
                  />
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="online" className="text-white font-['Inter']">Online</Label>
                  </div>
                </div>

                {/* Session Type Info */}
                <motion.div
                  key={sessionType}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-xl border ${
                    sessionType === 'offline' 
                      ? 'bg-purple-500/20 border-purple-500/30' 
                      : 'bg-blue-500/20 border-blue-500/30'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {sessionType === 'offline' ? (
                      <MapPin className="w-5 h-5 text-purple-300 mt-0.5" />
                    ) : (
                      <Wifi className="w-5 h-5 text-blue-300 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-medium text-white mb-1 font-['Inter']">
                        {sessionType === 'offline' ? 'Offline Session' : 'Online Session'}
                      </h4>
                      <p className="text-sm text-gray-200 font-['Inter']">
                        {sessionType === 'offline' 
                          ? 'Students will check-in using facial recognition and GPS. Continuous monitoring will track their presence throughout the class.'
                          : 'Students will join through the online meeting platform. Attendance will be tracked based on session duration and participation.'
                        }
                      </p>
                    </div>
                  </div>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Status & Controls Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* System Status - Only for Offline */}
            {sessionType === 'offline' && (
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-['Poppins']">System Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className={`p-4 rounded-xl border ${getStatusColor(systemStatus.gps)} text-center`}>
                      <div className="flex items-center justify-center mb-2">
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                      <p className="text-sm text-white font-['Inter'] mb-2">GPS Location</p>
                      <div className="flex justify-center">
                        {getStatusIcon(systemStatus.gps)}
                      </div>
                      <p className="text-xs text-gray-300 mt-1 font-['Inter']">
                        {systemStatus.gps === 'ready' ? 'Ready' : 
                         systemStatus.gps === 'error' ? 'Error' : 'Checking...'}
                      </p>
                    </div>

                    <div className={`p-4 rounded-xl border ${getStatusColor(systemStatus.bluetooth)} text-center`}>
                      <div className="flex items-center justify-center mb-2">
                        <Bluetooth className="w-6 h-6 text-white" />
                      </div>
                      <p className="text-sm text-white font-['Inter'] mb-2">Bluetooth</p>
                      <div className="flex justify-center">
                        {getStatusIcon(systemStatus.bluetooth)}
                      </div>
                      <p className="text-xs text-gray-300 mt-1 font-['Inter']">
                        {systemStatus.bluetooth === 'ready' ? 'Ready' : 
                         systemStatus.bluetooth === 'error' ? 'Error' : 'Checking...'}
                      </p>
                    </div>
                  </div>

                  {systemStatus.gps === 'error' && (
                    <div className="flex items-start space-x-2 p-3 bg-red-500/20 rounded-xl border border-red-500/30">
                      <AlertTriangle className="w-4 h-4 text-red-300 mt-0.5" />
                      <div>
                        <p className="text-sm text-red-200 font-['Inter']">Location access required</p>
                        <p className="text-xs text-red-300 font-['Inter']">
                          Please enable location services to start offline sessions
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Online Session Info */}
            {sessionType === 'online' && (
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-['Poppins']">Online Session Setup</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-blue-500/20 rounded-xl border border-blue-500/30">
                    <div className="flex items-center space-x-3 mb-3">
                      <Wifi className="w-5 h-5 text-blue-300" />
                      <span className="text-white font-medium font-['Inter']">Meeting Platform Ready</span>
                    </div>
                    <p className="text-sm text-blue-200 font-['Inter'] mb-3">
                      Students will receive meeting link automatically when session starts.
                    </p>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-green-300 font-['Inter']">System ready for online session</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Start Session Button */}
            <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
              <CardContent className="p-6">
                <motion.div
                  whileHover={canStartSession && !isStarting ? { scale: 1.02 } : {}}
                  whileTap={canStartSession && !isStarting ? { scale: 0.98 } : {}}
                >
                  <Button
                    onClick={handleStartSession}
                    disabled={!canStartSession || isStarting}
                    className={`w-full h-16 rounded-xl font-semibold font-['Inter'] shadow-2xl transition-all duration-300 ${
                      canStartSession
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white'
                        : 'bg-gray-500 text-gray-300 cursor-not-allowed'
                    }`}
                  >
                    {isStarting ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Starting Session...</span>
                      </div>
                    ) : canStartSession ? (
                      <div className="flex items-center space-x-2">
                        <Play className="w-6 h-6" />
                        <span>
                          {sessionType === 'offline' ? 'Begin Offline Session' : 'Start Online Session'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Settings className="w-6 h-6" />
                        <span>
                          {!selectedClass ? 'Select a class first' : 'System not ready'}
                        </span>
                      </div>
                    )}
                  </Button>
                </motion.div>

                {/* Additional Info */}
                <div className="mt-4 p-3 bg-gray-500/20 rounded-xl border border-gray-500/30">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-gray-300 mt-0.5" />
                    <div className="text-sm text-gray-300 font-['Inter']">
                      <p className="font-medium mb-1">Before starting:</p>
                      <ul className="space-y-1 text-xs">
                        <li>• Ensure all students are aware of the session</li>
                        <li>• Verify class schedule and location</li>
                        {sessionType === 'offline' && (
                          <li>• Confirm location services are enabled</li>
                        )}
                        {sessionType === 'online' && (
                          <li>• Test meeting platform connectivity</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}