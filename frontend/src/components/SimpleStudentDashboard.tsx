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
  ChevronRight
} from 'lucide-react';

interface SimpleStudentDashboardProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  onLogout: () => void;
}

export function SimpleStudentDashboard({ user, onLogout }: SimpleStudentDashboardProps) {
  const [greeting, setGreeting] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const courses = [
    {
      id: 1,
      title: 'Advanced React Development',
      instructor: 'Dr. Sarah Chen',
      progress: 78,
      totalLessons: 24,
      completedLessons: 18,
      status: 'active'
    },
    {
      id: 2,
      title: 'Database Systems',
      instructor: 'Prof. Michael Rodriguez',
      progress: 92,
      totalLessons: 20,
      completedLessons: 18,
      status: 'active'
    },
    {
      id: 3,
      title: 'Design Thinking & UX',
      instructor: 'Lisa Johnson',
      progress: 45,
      totalLessons: 16,
      completedLessons: 7,
      status: 'active'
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
    }
  ];

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BookOpen },
    { id: 'courses', label: 'My Courses', icon: Play },
    { id: 'assignments', label: 'Assignments', icon: FileText },
    { id: 'grades', label: 'Grades', icon: TrendingUp },
    { id: 'discussions', label: 'Discussions', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-semibold text-slate-900">EduPlatform</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="w-5 h-5" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
            </Button>
            
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarImage src="" />
                <AvatarFallback className="bg-blue-600 text-white">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="text-xs text-slate-500 capitalize">{user.userType}</div>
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
        <aside className="w-64 bg-white border-r h-[calc(100vh-73px)] p-6">
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={activeSection === item.id ? "default" : "ghost"}
                className={`w-full justify-start text-left ${
                  activeSection === item.id 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                onClick={() => setActiveSection(item.id)}
              >
                <item.icon className="w-4 h-4 mr-3" />
                {item.label}
              </Button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              {/* Welcome Section */}
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-slate-900">
                  {greeting}, {user.name.split(' ')[0]}! 👋
                </h1>
                <p className="text-slate-600">
                  Ready to continue your learning journey? You have 2 classes today.
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Active Courses</p>
                        <p className="text-2xl font-bold mt-1">3</p>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Pending Assignments</p>
                        <p className="text-2xl font-bold mt-1">2</p>
                      </div>
                      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-6 h-6 text-red-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Average Grade</p>
                        <p className="text-2xl font-bold mt-1">92%</p>
                      </div>
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Certificates</p>
                        <p className="text-2xl font-bold mt-1">5</p>
                      </div>
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <Award className="w-6 h-6 text-yellow-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Assignments Overview */}
              <Card>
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
                    {assignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">{assignment.title}</h4>
                            <Badge className={assignment.status === 'submitted' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}>
                              {assignment.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">{assignment.course}</p>
                          <div className="flex items-center space-x-4">
                            <div className="flex-1">
                              <Progress value={assignment.progress} className="h-2" />
                            </div>
                            <span className="text-sm text-slate-600">
                              Due: {new Date(assignment.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'courses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">My Courses</h1>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Browse Catalog
                </Button>
              </div>

              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <Card key={course.id} className="hover:shadow-lg transition-shadow">
                    <div className="aspect-video bg-gradient-to-r from-blue-600 to-purple-600 rounded-t-lg relative overflow-hidden">
                      <div className="absolute inset-0 bg-slate-900/60" />
                      <div className="absolute bottom-4 left-4">
                        <Badge className="bg-white/20 text-white">
                          {course.completedLessons}/{course.totalLessons} lessons
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-semibold">{course.title}</h3>
                          <p className="text-sm text-slate-600">{course.instructor}</p>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <Progress value={course.progress} className="h-2" />
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
                            Continue Learning
                          </Button>
                          <Button size="sm" variant="outline">
                            <Play className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Other sections placeholder */}
          {activeSection !== 'dashboard' && activeSection !== 'courses' && (
            <div className="text-center py-12">
              <h2 className="text-2xl font-semibold mb-4 capitalize">{activeSection}</h2>
              <p className="text-slate-600">This section is coming soon!</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}