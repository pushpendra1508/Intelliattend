import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Play, 
  FileText, 
  MessageSquare,
  Award,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  Star
} from 'lucide-react';
import { motion } from 'motion/react';

interface StudentDashboardProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  onLogout: () => void;
}

export function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [greeting, setGreeting] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const upcomingClasses = [
    {
      id: 1,
      title: 'Advanced React Patterns',
      instructor: 'Dr. Sarah Chen',
      time: '2:00 PM',
      duration: '1h 30m',
      type: 'live',
      color: 'bg-electric-blue'
    },
    {
      id: 2,
      title: 'Database Design',
      instructor: 'Prof. Michael Rodriguez',
      time: '4:00 PM',
      duration: '2h',
      type: 'recorded',
      color: 'bg-coral'
    }
  ];

  const assignments = [
    {
      id: 1,
      title: 'React Component Architecture',
      course: 'Advanced React',
      dueDate: '2024-09-20',
      status: 'pending',
      progress: 75
    },
    {
      id: 2,
      title: 'Database Schema Design',
      course: 'Database Systems',
      dueDate: '2024-09-22',
      status: 'submitted',
      progress: 100
    },
    {
      id: 3,
      title: 'UI/UX Case Study',
      course: 'Design Thinking',
      dueDate: '2024-09-25',
      status: 'overdue',
      progress: 45
    }
  ];

  const courses = [
    {
      id: 1,
      title: 'Advanced React Development',
      instructor: 'Dr. Sarah Chen',
      progress: 78,
      totalLessons: 24,
      completedLessons: 18,
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
      status: 'active'
    },
    {
      id: 2,
      title: 'Database Systems',
      instructor: 'Prof. Michael Rodriguez',
      progress: 92,
      totalLessons: 20,
      completedLessons: 18,
      image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400',
      status: 'active'
    },
    {
      id: 3,
      title: 'Design Thinking & UX',
      instructor: 'Lisa Johnson',
      progress: 45,
      totalLessons: 16,
      completedLessons: 7,
      image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=400',
      status: 'active'
    }
  ];

  const getAssignmentStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-success text-success-foreground';
      case 'overdue': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-amber-500 text-white';
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BookOpen },
    { id: 'courses', label: 'My Courses', icon: Play },
    { id: 'assignments', label: 'Assignments', icon: FileText },
    { id: 'grades', label: 'Grades', icon: TrendingUp },
    { id: 'discussions', label: 'Discussions', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-electric-blue rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl text-gradient-start">EduPlatform</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="w-5 h-5" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-coral rounded-full" />
            </Button>
            
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarImage src="" />
                <AvatarFallback className="bg-electric-blue text-white">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <div className="text-sm">{user.name}</div>
                <div className="text-xs text-muted-foreground capitalize">{user.userType}</div>
              </div>
            </div>
            
            <Button variant="ghost" size="sm" onClick={onLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <motion.aside 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-64 bg-white border-r border-border h-[calc(100vh-73px)] p-6"
        >
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={activeSection === item.id ? "default" : "ghost"}
                className={`w-full justify-start text-left ${
                  activeSection === item.id 
                    ? 'bg-electric-blue text-white' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setActiveSection(item.id)}
              >
                <item.icon className="w-4 h-4 mr-3" />
                {item.label}
              </Button>
            ))}
          </nav>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeSection === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              {/* Welcome Section */}
              <div className="space-y-2">
                <h1 className="text-3xl">
                  {greeting}, {user.name.split(' ')[0]}! 👋
                </h1>
                <p className="text-muted-foreground">
                  Ready to continue your learning journey? You have 2 classes today.
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-muted-foreground text-sm">Active Courses</p>
                          <p className="text-2xl mt-1">3</p>
                        </div>
                        <div className="w-12 h-12 bg-electric-blue/10 rounded-lg flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-electric-blue" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-muted-foreground text-sm">Pending Assignments</p>
                          <p className="text-2xl mt-1">2</p>
                        </div>
                        <div className="w-12 h-12 bg-coral/10 rounded-lg flex items-center justify-center">
                          <FileText className="w-6 h-6 text-coral" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-muted-foreground text-sm">Average Grade</p>
                          <p className="text-2xl mt-1">92%</p>
                        </div>
                        <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-success" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-muted-foreground text-sm">Certificates</p>
                          <p className="text-2xl mt-1">5</p>
                        </div>
                        <div className="w-12 h-12 bg-amber-500/10 rounded-lg flex items-center justify-center">
                          <Award className="w-6 h-6 text-amber-500" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                {/* Upcoming Classes */}
                <div className="lg:col-span-2">
                  <Card className="border-0 shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Calendar className="w-5 h-5 text-electric-blue" />
                        <span>Today's Classes</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {upcomingClasses.map((classItem, index) => (
                        <motion.div
                          key={classItem.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between p-4 bg-neutral-light rounded-xl"
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-3 h-8 ${classItem.color} rounded-full`} />
                            <div>
                              <h4 className="text-sm">{classItem.title}</h4>
                              <p className="text-xs text-muted-foreground">{classItem.instructor}</p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Clock className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {classItem.time} • {classItem.duration}
                                </span>
                                <Badge variant="secondary" className="text-xs">
                                  {classItem.type}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <Button size="sm" className="bg-electric-blue hover:bg-electric-blue/90">
                            Join
                          </Button>
                        </motion.div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-success rounded-full mt-2" />
                        <div className="text-sm">
                          <p>Completed lesson: "React Hooks Advanced"</p>
                          <p className="text-xs text-muted-foreground">2 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-electric-blue rounded-full mt-2" />
                        <div className="text-sm">
                          <p>Submitted assignment: "Component Architecture"</p>
                          <p className="text-xs text-muted-foreground">5 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-coral rounded-full mt-2" />
                        <div className="text-sm">
                          <p>Received grade: 95% on Database Quiz</p>
                          <p className="text-xs text-muted-foreground">1 day ago</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Assignments Overview */}
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Assignment Deadlines</CardTitle>
                    <Button variant="ghost" size="sm">
                      View All <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {assignments.map((assignment, index) => (
                      <motion.div
                        key={assignment.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 bg-neutral-light rounded-xl"
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm">{assignment.title}</h4>
                            <Badge className={`text-xs ${getAssignmentStatusColor(assignment.status)}`}>
                              {assignment.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">{assignment.course}</p>
                          <div className="flex items-center space-x-4">
                            <div className="flex-1">
                              <Progress value={assignment.progress} className="h-2" />
                            </div>
                            <span className="text-xs text-muted-foreground">
                              Due: {new Date(assignment.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeSection === 'courses' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h1 className="text-3xl">My Courses</h1>
                <Button className="bg-electric-blue hover:bg-electric-blue/90">
                  Browse Catalog
                </Button>
              </div>

              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {courses.map((course, index) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                  >
                    <Card className="border-0 shadow-sm hover:shadow-lg transition-shadow">
                      <div className="aspect-video bg-gradient-to-r from-electric-blue to-coral rounded-t-lg relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-start/60" />
                        <div className="absolute bottom-4 left-4">
                          <Badge className="bg-white/20 text-white border-white/30">
                            {course.completedLessons}/{course.totalLessons} lessons
                          </Badge>
                        </div>
                      </div>
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-lg">{course.title}</h3>
                            <p className="text-sm text-muted-foreground">{course.instructor}</p>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span>Progress</span>
                              <span>{course.progress}%</span>
                            </div>
                            <Progress value={course.progress} className="h-2" />
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button size="sm" className="flex-1 bg-electric-blue hover:bg-electric-blue/90">
                              Continue Learning
                            </Button>
                            <Button size="sm" variant="outline">
                              <Play className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Other sections would be implemented similarly */}
          {activeSection !== 'dashboard' && activeSection !== 'courses' && (
            <div className="text-center py-12">
              <h2 className="text-2xl mb-4 capitalize">{activeSection}</h2>
              <p className="text-muted-foreground">This section is coming soon!</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}