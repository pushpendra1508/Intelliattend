import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  BookOpen, 
  Users, 
  PenTool, 
  TrendingUp, 
  Plus, 
  FileText, 
  MessageSquare,
  Calendar,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  Clock,
  GraduationCap,
  BarChart3,
  Play,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';
import { StartSessionPage } from './StartSessionPage';
import { LiveSessionMonitorPage } from './LiveSessionMonitorPage';
import { ClassReportPage } from './ClassReportPage';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface TeacherDashboardProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  onLogout: () => void;
}

export function TeacherDashboard({ user, onLogout }: TeacherDashboardProps) {
  const [greeting, setGreeting] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [currentView, setCurrentView] = useState<'dashboard' | 'start-session' | 'live-session' | 'class-report'>('dashboard');
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [selectedClass, setSelectedClass] = useState<any>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const myCourses = [
    {
      id: 1,
      name: 'Advanced React Development',
      title: 'Advanced React Development',
      students: 45,
      completionRate: 78,
      nextClass: '2:00 PM Today',
      status: 'active',
      pendingGrades: 8,
      location: 'Room 301',
      schedule: 'MWF 10:00-11:30 AM'
    },
    {
      id: 2,
      name: 'JavaScript Fundamentals',
      title: 'JavaScript Fundamentals',
      students: 62,
      completionRate: 85,
      nextClass: '10:00 AM Tomorrow',
      status: 'active',
      pendingGrades: 12,
      location: 'Lab 204',
      schedule: 'TTh 2:00-3:30 PM'
    },
    {
      id: 3,
      name: 'Web Design Principles',
      title: 'Web Design Principles',
      students: 34,
      completionRate: 92,
      nextClass: '3:00 PM Friday',
      status: 'active',
      pendingGrades: 3,
      location: 'Room 205',
      schedule: 'MWF 1:00-2:30 PM'
    }
  ];

  const recentSubmissions = [
    {
      id: 1,
      studentName: 'Alex Johnson',
      assignment: 'React Component Architecture',
      course: 'Advanced React',
      submittedAt: '2 hours ago',
      status: 'pending'
    },
    {
      id: 2,
      studentName: 'Sarah Williams',
      assignment: 'JavaScript ES6 Features',
      course: 'JavaScript Fundamentals',
      submittedAt: '4 hours ago',
      status: 'pending'
    },
    {
      id: 3,
      studentName: 'Mike Chen',
      assignment: 'Responsive Design Challenge',
      course: 'Web Design',
      submittedAt: '1 day ago',
      status: 'graded'
    }
  ];

  const upcomingClasses = [
    {
      id: 1,
      title: 'Advanced React - Hooks Deep Dive',
      time: '2:00 PM',
      duration: '1h 30m',
      students: 45,
      type: 'live'
    },
    {
      id: 2,
      title: 'Office Hours - Q&A Session',
      time: '4:00 PM',
      duration: '1h',
      students: 15,
      type: 'office-hours'
    }
  ];

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'courses', label: 'My Courses', icon: BookOpen },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'assignments', label: 'Assignments', icon: FileText },
    { id: 'grading', label: 'Grading', icon: PenTool },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: Settings }
  ];

  const handleStartSession = () => {
    setCurrentView('start-session');
  };

  const handleStartSessionSubmit = (sessionData: any) => {
    setCurrentSession(sessionData);
    setCurrentView('live-session');
  };

  const handleEndSession = () => {
    setCurrentSession(null);
    setCurrentView('dashboard');
  };

  const handleViewClassReport = (classData: any) => {
    setSelectedClass(classData);
    setCurrentView('class-report');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedClass(null);
  };

  // Render different views based on currentView
  if (currentView === 'start-session') {
    return (
      <StartSessionPage
        user={user}
        onBack={handleBackToDashboard}
        onStartSession={handleStartSessionSubmit}
      />
    );
  }

  if (currentView === 'live-session' && currentSession) {
    return (
      <LiveSessionMonitorPage
        user={user}
        sessionData={currentSession}
        onEndSession={handleEndSession}
        onBack={handleBackToDashboard}
      />
    );
  }

  if (currentView === 'class-report' && selectedClass) {
    return (
      <ClassReportPage
        user={user}
        selectedClass={selectedClass}
        onBack={handleBackToDashboard}
      />
    );
  }

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1636772523547-5577d04e8dc1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWFjaGVyJTIwY2xhc3Nyb29tJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc1ODIxNjk4NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="Teacher classroom professional"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-teal-900/90 to-cyan-900/95" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-white font-['Poppins']">IntelliAttend</h1>
                    <p className="text-xs text-teal-200 font-['Inter']">Teacher Portal</p>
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
                    <AvatarFallback className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block">
                    <div className="text-sm font-medium text-white font-['Inter']">{user.name}</div>
                    <div className="text-xs text-teal-200 font-['Inter'] capitalize">{user.userType} • Professor</div>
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
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-white mb-2 font-['Poppins']">
                  {greeting}, Professor {user.name.split(' ')[user.name.split(' ').length - 1]}! 👨‍🏫
                </h2>
                <p className="text-teal-200 text-lg font-['Inter']">
                  Ready to start your attendance session?
                </p>
              </div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  onClick={handleStartSession}
                  className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white font-semibold font-['Inter'] shadow-xl h-12 px-6"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start Attendance Session
                </Button>
              </motion.div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-teal-200 text-sm font-['Inter']">Active Courses</p>
                      <p className="text-3xl font-bold text-white mt-1 font-['Poppins']">3</p>
                    </div>
                    <div className="w-12 h-12 bg-teal-500/20 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-teal-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              whileHover={{ y: -5 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-teal-200 text-sm font-['Inter']">Total Students</p>
                      <p className="text-3xl font-bold text-white mt-1 font-['Poppins']">141</p>
                    </div>
                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-green-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              whileHover={{ y: -5 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-teal-200 text-sm font-['Inter']">Pending Grades</p>
                      <p className="text-3xl font-bold text-white mt-1 font-['Poppins']">23</p>
                    </div>
                    <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                      <PenTool className="w-6 h-6 text-red-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              whileHover={{ y: -5 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-teal-200 text-sm font-['Inter']">Avg. Rating</p>
                      <p className="text-3xl font-bold text-white mt-1 font-['Poppins']">4.8</p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-yellow-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* My Courses */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl text-white font-['Poppins']">My Courses</CardTitle>
                      <Button variant="ghost" className="text-teal-300 hover:text-white hover:bg-white/10">
                        View All <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {myCourses.map((course, index) => (
                      <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 bg-white/10 rounded-xl border border-white/20 hover:border-white/40 transition-all duration-300"
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-white font-['Inter']">{course.title}</h4>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                {course.students} students
                              </Badge>
                              {course.pendingGrades > 0 && (
                                <Badge className="bg-red-500 text-white">
                                  {course.pendingGrades} to grade
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-teal-200 mb-3 font-['Inter']">
                            <span>Next: {course.nextClass}</span>
                            <span>•</span>
                            <span>{course.location}</span>
                            <span>•</span>
                            <span>{course.completionRate}% complete</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="flex-1">
                              <Progress value={course.completionRate} className="h-2 bg-white/20" />
                            </div>
                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                onClick={() => handleViewClassReport(course)}
                                className="bg-teal-500 hover:bg-teal-600 text-white font-['Inter']"
                              >
                                <BarChart3 className="w-3 h-3 mr-1" />
                                Reports
                              </Button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Recent Activity */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                  <CardHeader>
                    <CardTitle className="text-lg text-white font-['Poppins']">Recent Submissions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {recentSubmissions.slice(0, 3).map((submission, index) => (
                      <motion.div
                        key={submission.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback className="bg-teal-500/20 text-teal-300 text-xs">
                                {submission.studentName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-white font-['Inter']">{submission.studentName}</span>
                          </div>
                          <Badge variant={submission.status === 'pending' ? 'secondary' : 'default'} className="text-xs">
                            {submission.status}
                          </Badge>
                        </div>
                        <div className="text-xs text-teal-200 pl-8 font-['Inter']">
                          <p>{submission.assignment}</p>
                          <p>{submission.submittedAt}</p>
                        </div>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                  <CardHeader>
                    <CardTitle className="text-lg text-white font-['Poppins']">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-white hover:bg-white/10 font-['Inter']"
                      onClick={handleStartSession}
                    >
                      <Activity className="w-4 h-4 mr-3" />
                      Start Live Session
                    </Button>
                    <Button variant="ghost" className="w-full justify-start text-white hover:bg-white/10 font-['Inter']">
                      <FileText className="w-4 h-4 mr-3" />
                      Create Assignment
                    </Button>
                    <Button variant="ghost" className="w-full justify-start text-white hover:bg-white/10 font-['Inter']">
                      <MessageSquare className="w-4 h-4 mr-3" />
                      Message Students
                    </Button>
                    <Button variant="ghost" className="w-full justify-start text-white hover:bg-white/10 font-['Inter']">
                      <Calendar className="w-4 h-4 mr-3" />
                      Schedule Class
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}