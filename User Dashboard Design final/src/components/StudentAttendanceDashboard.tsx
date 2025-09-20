import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  GraduationCap,
  Camera,
  MapPin,
  Bluetooth,
  Clock,
  Calendar,
  TrendingUp,
  Bell,
  Settings,
  LogOut,
  CheckCircle,
  XCircle,
  Wifi,
  Smartphone,
  BarChart3,
  BookOpen,
  User
} from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { MarkAttendancePage } from './MarkAttendancePage';
import { toast } from "sonner@2.0.3";

interface StudentAttendanceDashboardProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  onLogout: () => void;
}

export function StudentAttendanceDashboard({ user, onLogout }: StudentAttendanceDashboardProps) {
  const [greeting, setGreeting] = useState('');
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [isMarking, setIsMarking] = useState(false);
  const [overallAttendance, setOverallAttendance] = useState(85);
  const [currentView, setCurrentView] = useState<'dashboard' | 'mark-attendance'>('dashboard');
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [activeSessions, setActiveSessions] = useState<any[]>([]);
  const [lectureEndTime, setLectureEndTime] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
    
    // Fetch active sessions and attendance stats
    fetchActiveSessions();
    fetchAttendanceStats();
  }, []);

  // Timer for lecture countdown
  useEffect(() => {
    if (!lectureEndTime) return;

    const timer = setInterval(() => {
      const now = new Date();
      const endTime = new Date(lectureEndTime);
      const diff = endTime.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining('Lecture Ended');
        toast.info('📚 Lecture has ended! You can now leave the session.');
        setLectureEndTime(null);
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeRemaining(`${minutes}m ${seconds}s`);
      } else {
        setTimeRemaining(`${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lectureEndTime]);

  const fetchActiveSessions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/sessions?status=active', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setActiveSessions(data.data.sessions || []);
        
        // Find current session (if any)
        const now = new Date();
        const currentSession = data.data.sessions?.find((session: any) => {
          const startTime = new Date(`${session.scheduledDate}T${session.startTime}`);
          const endTime = new Date(`${session.scheduledDate}T${session.endTime}`);
          return now >= startTime && now <= endTime;
        });
        
        if (currentSession) {
          setCurrentSession(currentSession);
          setLectureEndTime(`${currentSession.scheduledDate}T${currentSession.endTime}`);
        }
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const subjects = [
    { name: 'Data Structures', present: 32, total: 40, percentage: 80 },
    { name: 'Web Development', present: 28, total: 35, percentage: 80 },
    { name: 'Database Systems', present: 25, total: 30, percentage: 83 },
    { name: 'Computer Networks', present: 22, total: 28, percentage: 79 },
    { name: 'Software Engineering', present: 30, total: 33, percentage: 91 }
  ];

  const weeklyData = [
    { day: 'Mon', status: 'present' },
    { day: 'Tue', status: 'present' },
    { day: 'Wed', status: 'absent' },
    { day: 'Thu', status: 'present' },
    { day: 'Fri', status: 'present' },
    { day: 'Sat', status: 'present' },
    { day: 'Sun', status: 'holiday' }
  ];

  const handleMarkAttendance = () => {
    // Create mock session data
    const sessionData = {
      className: 'Data Structures & Algorithms',
      sessionId: 'ds_algo_' + Date.now(),
      teacher: 'Prof. Johnson',
      startTime: new Date().toISOString()
    };
    setCurrentSession(sessionData);
    setCurrentView('mark-attendance');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setCurrentSession(null);
    // If returning from successful attendance marking, update the state
    setAttendanceMarked(true);
    // Refresh attendance data after marking
    fetchAttendanceStats();
  };

  const fetchAttendanceStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/attendance/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Update attendance statistics
        if (data.data && data.data.attendanceRate) {
          setOverallAttendance(Math.round(data.data.attendanceRate));
        }
      }
    } catch (error) {
      console.error('Error fetching attendance stats:', error);
    }
  };

  const getSubjectColor = (percentage: number) => {
    if (percentage >= 85) return 'text-green-600 bg-green-100';
    if (percentage >= 75) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 85) return 'bg-green-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Render MarkAttendancePage if in mark-attendance mode
  if (currentView === 'mark-attendance' && currentSession) {
    return (
      <MarkAttendancePage
        user={user}
        onBack={handleBackToDashboard}
        sessionData={currentSession}
      />
    );
  }

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1693011142814-aa33d7d1535c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdW5pdmVyc2l0eSUyMGNhbXB1c3xlbnwxfHx8fDE3NTgyMTY5ODB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="University campus"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-blue-900/85 to-purple-900/90" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-white font-['Poppins']">IntelliAttend</h1>
                    <p className="text-xs text-blue-200 font-['Inter']">Student Portal</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm" className="relative text-white hover:bg-white/10">
                  <Bell className="w-5 h-5" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                </Button>
                
                <div className="flex items-center space-x-3">
                  <Avatar className="border-2 border-white/30">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block">
                    <div className="text-sm font-medium text-white font-['Inter']">{user.name}</div>
                    <div className="text-xs text-blue-200 font-['Inter']">Student ID: ST2024001</div>
                  </div>
                </div>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onLogout}
                  className="text-white hover:bg-white/10"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto p-6">
          {/* Welcome Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <h2 className="text-3xl font-bold text-white mb-2 font-['Poppins']">
              {greeting}, {user.name.split(' ')[0]}! 👋
            </h2>
            <p className="text-blue-200 text-lg font-['Inter']">
              Ready to mark your attendance for today?
            </p>
          </motion.div>

          {/* Current Session Information */}
          {currentSession && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-8"
            >
              <Card className="border-0 bg-gradient-to-r from-green-500/20 to-blue-500/20 backdrop-blur-lg border border-green-400/30 shadow-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-green-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white font-['Poppins']">
                          {currentSession.title || 'Current Lecture'}
                        </h3>
                        <p className="text-green-200 font-['Inter']">
                          {currentSession.course} • {currentSession.subject}
                        </p>
                        <p className="text-sm text-green-300 font-['Inter']">
                          Teacher: {currentSession.teacher?.name || 'Unknown'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white font-['Poppins']">
                        {timeRemaining}
                      </div>
                      <p className="text-sm text-green-200 font-['Inter']">
                        Time Remaining
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* No Active Session Message */}
          {!currentSession && activeSessions.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-8"
            >
              <Card className="border-0 bg-yellow-500/20 backdrop-blur-lg border border-yellow-400/30 shadow-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                      <Clock className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white font-['Poppins']">
                        No Active Lecture
                      </h3>
                      <p className="text-yellow-200 font-['Inter']">
                        There are no active lectures at the moment. Check back later!
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-3 gap-8 mb-8">
            {/* Main Attendance Hub */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-2xl text-white font-['Poppins']">
                          Attendance Hub
                        </CardTitle>
                        <CardDescription className="text-blue-200 font-['Inter']">
                          Mark your attendance and track progress
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-white font-['Poppins']">
                          {overallAttendance}%
                        </div>
                        <p className="text-sm text-blue-200 font-['Inter']">Overall</p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    {/* Circular Progress */}
                    <div className="flex items-center justify-center">
                      <div className="relative w-48 h-48">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="8"
                            fill="none"
                          />
                          <motion.circle
                            cx="50"
                            cy="50"
                            r="40"
                            stroke="#4A4AFF"
                            strokeWidth="8"
                            fill="none"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 40}`}
                            initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                            animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - overallAttendance / 100) }}
                            transition={{ duration: 1.5, delay: 0.5 }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-4xl font-bold text-white font-['Poppins']">
                              {overallAttendance}%
                            </div>
                            <p className="text-blue-200 text-sm font-['Inter']">Attendance</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Today's Status */}
                    <div className="bg-white/10 rounded-2xl p-6 border border-white/20">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-white font-['Poppins']">
                          Today's Status
                        </h3>
                        <Badge className={attendanceMarked ? 'bg-green-500' : 'bg-yellow-500'}>
                          {attendanceMarked ? 'Present' : 'Not Marked'}
                        </Badge>
                      </div>

                      {/* System Status */}
                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="text-center">
                          <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2 ${
                            attendanceMarked ? 'bg-green-500' : 'bg-white/20'
                          }`}>
                            <Camera className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-xs text-blue-200 font-['Inter']">Camera</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2 ${
                            attendanceMarked ? 'bg-green-500' : 'bg-white/20'
                          }`}>
                            <MapPin className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-xs text-blue-200 font-['Inter']">Location</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2 ${
                            attendanceMarked ? 'bg-green-500' : 'bg-white/20'
                          }`}>
                            <Bluetooth className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-xs text-blue-200 font-['Inter']">Bluetooth</p>
                        </div>
                      </div>

                      {/* Mark Attendance Button */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          onClick={handleMarkAttendance}
                          disabled={attendanceMarked || isMarking}
                          className={`w-full h-14 rounded-xl text-white font-semibold font-['Inter'] shadow-2xl transition-all duration-300 ${
                            attendanceMarked 
                              ? 'bg-green-500 hover:bg-green-600' 
                              : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700'
                          }`}
                        >
                          {isMarking ? (
                            <div className="flex items-center space-x-2">
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Verifying...</span>
                            </div>
                          ) : attendanceMarked ? (
                            <div className="flex items-center space-x-2">
                              <CheckCircle className="w-5 h-5" />
                              <span>Attendance Marked</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <Camera className="w-5 h-5" />
                              <span>Mark Attendance</span>
                            </div>
                          )}
                        </Button>
                      </motion.div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-blue-300" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white font-['Poppins']">142</p>
                        <p className="text-blue-200 text-sm font-['Inter']">Total Classes</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-green-300" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white font-['Poppins']">121</p>
                        <p className="text-green-200 text-sm font-['Inter']">Present Days</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                        <XCircle className="w-6 h-6 text-red-300" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white font-['Poppins']">21</p>
                        <p className="text-red-200 text-sm font-['Inter']">Absent Days</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>

          {/* Subject-wise Attendance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mb-8"
          >
            <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
              <CardHeader>
                <CardTitle className="text-xl text-white font-['Poppins']">Subject-wise Attendance</CardTitle>
                <CardDescription className="text-blue-200 font-['Inter']">
                  Track your attendance across all subjects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {subjects.map((subject, index) => (
                    <motion.div
                      key={subject.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.1 * index }}
                      className="bg-white/10 rounded-xl p-4 border border-white/20"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-white font-['Inter']">{subject.name}</h4>
                            <p className="text-sm text-blue-200 font-['Inter']">
                              {subject.present}/{subject.total} classes
                            </p>
                          </div>
                        </div>
                        <Badge className={getSubjectColor(subject.percentage)}>
                          {subject.percentage}%
                        </Badge>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-2">
                        <motion.div
                          className={`h-2 rounded-full ${getProgressColor(subject.percentage)}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${subject.percentage}%` }}
                          transition={{ duration: 1, delay: 0.2 * index }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Weekly Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
              <CardHeader>
                <CardTitle className="text-xl text-white font-['Poppins']">This Week's Overview</CardTitle>
                <CardDescription className="text-blue-200 font-['Inter']">
                  Your attendance pattern for the current week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-4">
                  {weeklyData.map((day, index) => (
                    <motion.div
                      key={day.day}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: 0.1 * index }}
                      className="text-center"
                    >
                      <div className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-2 ${
                        day.status === 'present' ? 'bg-green-500' :
                        day.status === 'absent' ? 'bg-red-500' : 'bg-gray-500'
                      }`}>
                        {day.status === 'present' ? (
                          <CheckCircle className="w-6 h-6 text-white" />
                        ) : day.status === 'absent' ? (
                          <XCircle className="w-6 h-6 text-white" />
                        ) : (
                          <Calendar className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <p className="text-sm text-white font-['Inter']">{day.day}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </div>
  );
}