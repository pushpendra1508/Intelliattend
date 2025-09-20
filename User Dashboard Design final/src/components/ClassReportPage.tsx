import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  Users, 
  CheckCircle,
  XCircle,
  Edit2,
  Download,
  Filter,
  TrendingUp,
  Clock,
  MapPin,
  Wifi
} from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from "sonner@2.0.3";

interface ClassReportPageProps {
  user: {
    name: string;
    email: string;
    userType: string;
  };
  selectedClass: {
    id: number;
    name: string;
    students: number;
    location: string;
    schedule: string;
  };
  onBack: () => void;
}

interface AttendanceRecord {
  sessionId: string;
  date: string;
  type: 'offline' | 'online';
  duration: string;
  totalStudents: number;
  presentStudents: number;
  attendanceRate: number;
  students: {
    id: string;
    name: string;
    status: 'present' | 'absent';
    checkInTime?: string;
    duration?: string;
    canEdit: boolean;
  }[];
}

export function ClassReportPage({ user, selectedClass, onBack }: ClassReportPageProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'offline' | 'online'>('all');

  useEffect(() => {
    loadAttendanceData(selectedDate);
  }, [selectedDate]);

  const loadAttendanceData = async (date: Date) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock data - in real app, this would come from API
    const mockData: AttendanceRecord = {
      sessionId: `session_${date.getTime()}`,
      date: date.toISOString(),
      type: Math.random() > 0.5 ? 'offline' : 'online',
      duration: '1h 30m',
      totalStudents: selectedClass.students,
      presentStudents: Math.floor(selectedClass.students * (0.7 + Math.random() * 0.25)),
      attendanceRate: 0,
      students: Array.from({ length: selectedClass.students }, (_, i) => ({
        id: `student_${i + 1}`,
        name: `Student ${String(i + 1).padStart(2, '0')}`,
        status: Math.random() > 0.25 ? 'present' : 'absent',
        checkInTime: Math.random() > 0.25 ? 
          new Date(date.getTime() + Math.random() * 3600000).toISOString() : undefined,
        duration: Math.random() > 0.25 ? `${Math.floor(60 + Math.random() * 30)}m` : undefined,
        canEdit: true
      }))
    };

    mockData.attendanceRate = Math.round((mockData.presentStudents / mockData.totalStudents) * 100);
    setAttendanceData(mockData);
    setIsLoading(false);
  };

  const handleStatusChange = (studentId: string, newStatus: 'present' | 'absent') => {
    if (!attendanceData) return;

    setAttendanceData(prev => {
      if (!prev) return null;
      
      const updatedStudents = prev.students.map(student =>
        student.id === studentId ? { ...student, status: newStatus } : student
      );
      
      const presentCount = updatedStudents.filter(s => s.status === 'present').length;
      
      return {
        ...prev,
        students: updatedStudents,
        presentStudents: presentCount,
        attendanceRate: Math.round((presentCount / prev.totalStudents) * 100)
      };
    });

    toast.success(`Student status updated to ${newStatus}`);
  };

  const handleExportReport = () => {
    toast.success('Report exported successfully!');
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const filteredData = attendanceData ? {
    ...attendanceData,
    students: filterType === 'all' 
      ? attendanceData.students
      : attendanceData.students.filter(s => 
          filterType === 'present' ? s.status === 'present' : s.status === 'absent'
        )
  } : null;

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
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-white font-['Poppins']">Class Report</h1>
                <p className="text-sm text-teal-200 font-['Inter']">{selectedClass.name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                onClick={handleExportReport}
                className="bg-teal-500 hover:bg-teal-600 text-white font-['Inter']"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto p-6">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Date Picker & Filters */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-['Poppins']">Select Date</CardTitle>
                </CardHeader>
                <CardContent>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal bg-white/10 border-white/20 text-white hover:bg-white/20"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formatDate(selectedDate)}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => date && setSelectedDate(date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-['Poppins']">Filters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm text-teal-200 font-['Inter'] mb-2 block">Status Filter</label>
                    <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Students</SelectItem>
                        <SelectItem value="present">Present Only</SelectItem>
                        <SelectItem value="absent">Absent Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Class Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-['Poppins']">Class Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-teal-200 font-['Inter']">Total Students:</span>
                    <span className="text-white font-['Inter']">{selectedClass.students}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-teal-200 font-['Inter']">Location:</span>
                    <span className="text-white font-['Inter'] text-sm">{selectedClass.location}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-teal-200 font-['Inter']">Schedule:</span>
                    <span className="text-white font-['Inter'] text-sm">{selectedClass.schedule}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Attendance Report */}
          <div className="lg:col-span-3 space-y-6">
            {isLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center h-64"
              >
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-white font-['Inter']">Loading attendance data...</p>
                </div>
              </motion.div>
            ) : attendanceData ? (
              <>
                {/* Session Summary */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl text-white font-['Poppins']">
                          Session Summary - {formatDate(selectedDate)}
                        </CardTitle>
                        <Badge className={attendanceData.type === 'offline' ? 'bg-purple-500' : 'bg-blue-500'}>
                          {attendanceData.type === 'offline' ? (
                            <><MapPin className="w-3 h-3 mr-1" /> Offline Session</>
                          ) : (
                            <><Wifi className="w-3 h-3 mr-1" /> Online Session</>
                          )}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-4 gap-6">
                        <div className="text-center p-4 bg-white/10 rounded-xl">
                          <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                            <CheckCircle className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-2xl font-bold text-white font-['Poppins']">
                            {attendanceData.presentStudents}
                          </p>
                          <p className="text-sm text-green-200 font-['Inter']">Present</p>
                        </div>

                        <div className="text-center p-4 bg-white/10 rounded-xl">
                          <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                            <XCircle className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-2xl font-bold text-white font-['Poppins']">
                            {attendanceData.totalStudents - attendanceData.presentStudents}
                          </p>
                          <p className="text-sm text-red-200 font-['Inter']">Absent</p>
                        </div>

                        <div className="text-center p-4 bg-white/10 rounded-xl">
                          <div className="w-12 h-12 bg-teal-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                            <TrendingUp className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-2xl font-bold text-white font-['Poppins']">
                            {attendanceData.attendanceRate}%
                          </p>
                          <p className="text-sm text-teal-200 font-['Inter']">Attendance Rate</p>
                        </div>

                        <div className="text-center p-4 bg-white/10 rounded-xl">
                          <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                            <Clock className="w-6 h-6 text-white" />
                          </div>
                          <p className="text-2xl font-bold text-white font-['Poppins']">
                            {attendanceData.duration}
                          </p>
                          <p className="text-sm text-blue-200 font-['Inter']">Duration</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Student List */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <Card className="border-0 bg-white/10 backdrop-blur-lg border border-white/20">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl text-white font-['Poppins']">
                          Student Attendance ({filteredData?.students.length} students)
                        </CardTitle>
                        <div className="flex items-center space-x-2">
                          <Filter className="w-4 h-4 text-teal-300" />
                          <span className="text-sm text-teal-300 font-['Inter']">
                            {filterType === 'all' ? 'All' : filterType === 'present' ? 'Present' : 'Absent'} Students
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {filteredData?.students.map((student, index) => (
                          <motion.div
                            key={student.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 * index }}
                            className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                              student.status === 'present' 
                                ? 'bg-green-500/20 border-green-500/30' 
                                : 'bg-red-500/20 border-red-500/30'
                            } hover:border-white/40`}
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
                                  {student.status === 'present' ? (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-red-400" />
                                  )}
                                  <span className={`text-sm font-['Inter'] ${
                                    student.status === 'present' ? 'text-green-400' : 'text-red-400'
                                  }`}>
                                    {student.status === 'present' ? 'Present' : 'Absent'}
                                  </span>
                                </div>
                                
                                {student.checkInTime && (
                                  <p className="text-xs text-teal-200 font-['Inter'] mt-1">
                                    Check-in: {new Date(student.checkInTime).toLocaleTimeString()}
                                  </p>
                                )}
                                
                                {student.duration && (
                                  <p className="text-xs text-blue-200 font-['Inter'] mt-1">
                                    Duration: {student.duration}
                                  </p>
                                )}
                              </div>
                            </div>
                            
                            {student.canEdit && (
                              <div className="flex items-center space-x-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleStatusChange(student.id, 
                                    student.status === 'present' ? 'absent' : 'present'
                                  )}
                                  className="text-white hover:bg-white/10"
                                >
                                  <Edit2 className="w-3 h-3 mr-1" />
                                  Override
                                </Button>
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="p-8 bg-white/10 rounded-2xl border border-white/20">
                  <CalendarIcon className="w-16 h-16 text-teal-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2 font-['Poppins']">No Session Data</h3>
                  <p className="text-teal-200 font-['Inter']">
                    No attendance session was conducted on {formatDate(selectedDate)}.
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}