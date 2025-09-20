import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { 
  ArrowLeft, 
  Users, 
  Clock, 
  StopCircle,
  CheckCircle,
  XCircle,
  Wifi,
  MapPin,
  AlertTriangle,
  Activity,
  Eye,
  Signal
} from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from "sonner@2.0.3";

interface LiveSessionMonitorPageProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  sessionData: {
    sessionId: string;
    className: string;
    type: 'offline' | 'online';
    startTime: string;
    students: number;
    location?: string;
  };
  onEndSession: () => void;
  onBack: () => void;
}

interface StudentStatus {
  id: string;
  name: string;
  status: 'present' | 'absent' | 'in-range' | 'out-of-range' | 'connected' | 'disconnected';
  checkInTime?: string;
  lastSeen?: string;
  location?: string;
}

export function LiveSessionMonitorPage({ user, sessionData, onEndSession, onBack }: LiveSessionMonitorPageProps) {
  const [sessionDuration, setSessionDuration] = useState(0);
  const [studentsData, setStudentsData] = useState<StudentStatus[]>([]);
  const [isEnding, setIsEnding] = useState(false);

  useEffect(() => {
    // Initialize students data
    const initialStudents: StudentStatus[] = Array.from({ length: sessionData.students }, (_, i) => ({
      id: `student_${i + 1}`,
      name: `Student ${i + 1}`,
      status: sessionData.type === 'offline' ? 'absent' : 'disconnected',
      checkInTime: undefined,
      lastSeen: undefined
    }));

    // Simulate some students checking in/connecting
    const connectedCount = Math.floor(sessionData.students * 0.7); // 70% attendance
    for (let i = 0; i < connectedCount; i++) {
      const randomIndex = Math.floor(Math.random() * initialStudents.length);
      if (initialStudents[randomIndex].status === 'absent' || initialStudents[randomIndex].status === 'disconnected') {
        initialStudents[randomIndex] = {
          ...initialStudents[randomIndex],
          status: sessionData.type === 'offline' ? 'in-range' : 'connected',
          checkInTime: new Date(Date.now() - Math.random() * 600000).toISOString(), // Random time in last 10 mins
          lastSeen: new Date().toISOString()
        };
      }
    }

    setStudentsData(initialStudents);
  }, [sessionData]);

  useEffect(() => {
    // Update session duration every second
    const interval = setInterval(() => {
      const start = new Date(sessionData.startTime);
      const now = new Date();
      const duration = Math.floor((now.getTime() - start.getTime()) / 1000);
      setSessionDuration(duration);
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionData.startTime]);

  useEffect(() => {
    // Simulate real-time status updates for offline sessions
    if (sessionData.type === 'offline') {
      const interval = setInterval(() => {
        setStudentsData(prev => prev.map(student => {
          if (student.status === 'in-range' && Math.random() < 0.1) {
            // 10% chance of going out of range
            return { ...student, status: 'out-of-range', lastSeen: new Date().toISOString() };
          } else if (student.status === 'out-of-range' && Math.random() < 0.3) {
            // 30% chance of coming back in range
            return { ...student, status: 'in-range', lastSeen: new Date().toISOString() };
          }
          return student;
        }));
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [sessionData.type]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusInfo = (status: StudentStatus['status']) => {
    switch (status) {
      case 'in-range':
        return { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/20', label: 'In Range' };
      case 'out-of-range':
        return { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/20', label: 'Out of Range' };
      case 'connected':
        return { icon: Wifi, color: 'text-green-400', bg: 'bg-green-500/20', label: 'Connected' };
      case 'disconnected':
        return { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/20', label: 'Disconnected' };
      case 'present':
        return { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/20', label: 'Present' };
      default:
        return { icon: XCircle, color: 'text-gray-400', bg: 'bg-gray-500/20', label: 'Absent' };
    }
  };

  const activeStudents = studentsData.filter(s => 
    sessionData.type === 'offline' 
      ? ['in-range', 'out-of-range'].includes(s.status)
      : s.status === 'connected'
  ).length;

  const handleEndSession = async () => {
    setIsEnding(true);
    
    // Simulate ending session
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast.success('Session ended successfully!');
    onEndSession();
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
                disabled={isEnding}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-white font-['Poppins']">Live Session Monitor</h1>
                <p className="text-sm text-teal-200 font-['Inter']">{sessionData.className}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge className="bg-green-500 animate-pulse">
                <Activity className="w-3 h-3 mr-1" />
                Live
              </Badge>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <Clock className="w-3 h-3 mr-1" />
                {formatDuration(sessionDuration)}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto p-6">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Session Overview */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-['Poppins']">Session Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-teal-200 font-['Inter']">Type:</span>
                      <Badge className={sessionData.type === 'offline' ? 'bg-purple-500' : 'bg-blue-500'}>
                        {sessionData.type === 'offline' ? (
                          <><MapPin className="w-3 h-3 mr-1" /> Offline</>
                        ) : (
                          <><Wifi className="w-3 h-3 mr-1" /> Online</>
                        )}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-teal-200 font-['Inter']">Duration:</span>
                      <span className="text-white font-['Inter']">{formatDuration(sessionDuration)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-teal-200 font-['Inter']">Total Students:</span>
                      <span className="text-white font-['Inter']">{sessionData.students}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-teal-200 font-['Inter']">Active:</span>
                      <span className="text-green-400 font-['Inter']">{activeStudents}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-teal-200 font-['Inter']">Attendance Rate:</span>
                      <span className="text-white font-['Inter']">
                        {Math.round((activeStudents / sessionData.students) * 100)}%
                      </span>
                    </div>

                    {sessionData.location && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-teal-200 font-['Inter']">Location:</span>
                        <span className="text-white font-['Inter'] text-sm">{sessionData.location}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Session Controls */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-['Poppins']">Controls</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <motion.div
                    whileHover={!isEnding ? { scale: 1.02 } : {}}
                    whileTap={!isEnding ? { scale: 0.98 } : {}}
                  >
                    <Button
                      onClick={handleEndSession}
                      disabled={isEnding}
                      className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold font-['Inter']"
                    >
                      {isEnding ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Ending...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <StopCircle className="w-4 h-4" />
                          <span>End Session</span>
                        </div>
                      )}
                    </Button>
                  </motion.div>

                  <div className="p-3 bg-yellow-500/20 rounded-xl border border-yellow-500/30">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-300 mt-0.5" />
                      <div className="text-sm text-yellow-200 font-['Inter']">
                        <p className="font-medium mb-1">Note:</p>
                        <p className="text-xs">
                          Ending the session will finalize attendance records. 
                          This action cannot be undone.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Students List */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl text-white font-['Poppins']">
                      Student Status {sessionData.type === 'offline' ? '(Live Monitoring)' : '(Connected Participants)'}
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      <Signal className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-green-400 font-['Inter']">Live Updates</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {studentsData.map((student, index) => {
                      const statusInfo = getStatusInfo(student.status);
                      return (
                        <motion.div
                          key={student.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: 0.05 * index }}
                          className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                            statusInfo.bg
                          } border-white/20 hover:border-white/40`}
                        >
                          <div className="flex items-center space-x-4">
                            <Avatar className="border-2 border-white/30">
                              <AvatarFallback className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-sm">
                                {student.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div>
                              <h4 className="font-medium text-white font-['Inter']">{student.name}</h4>
                              <div className="flex items-center space-x-2">
                                <statusInfo.icon className={`w-4 h-4 ${statusInfo.color}`} />
                                <span className={`text-sm ${statusInfo.color} font-['Inter']`}>
                                  {statusInfo.label}
                                </span>
                              </div>
                              
                              {student.checkInTime && (
                                <p className="text-xs text-teal-200 font-['Inter'] mt-1">
                                  Check-in: {new Date(student.checkInTime).toLocaleTimeString()}
                                </p>
                              )}
                              
                              {student.lastSeen && student.status === 'out-of-range' && (
                                <p className="text-xs text-yellow-300 font-['Inter'] mt-1">
                                  Last seen: {new Date(student.lastSeen).toLocaleTimeString()}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {student.status === 'in-range' && (
                              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                            )}
                            {student.status === 'connected' && (
                              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                            )}
                            {student.status === 'out-of-range' && (
                              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}