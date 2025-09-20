import { useState } from 'react';
import { RoleSelectionPage } from './components/RoleSelectionPage';
import { PremiumAuthForm } from './components/PremiumAuthForm';
import { StudentAttendanceDashboard } from './components/StudentAttendanceDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner@2.0.3";

interface User {
  name: string;
  email: string;
  userType: 'student' | 'teacher' | 'admin';
}

export default function App() {
  const [currentView, setCurrentView] = useState<'role-selection' | 'login' | 'signup' | 'dashboard'>('role-selection');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [user, setUser] = useState<User | null>(null);

  const handleRoleSelect = (role: 'student' | 'teacher' | 'admin') => {
    setSelectedRole(role);
    setAuthMode('login');
    setCurrentView('login');
  };

  const handleBackToRoleSelection = () => {
    setCurrentView('role-selection');
  };

  const handleToggleAuthMode = () => {
    setAuthMode(prev => prev === 'login' ? 'signup' : 'login');
  };

  const handleAuthSubmit = async (formData: any) => {
    try {
      const apiUrl = 'http://localhost:5000/api/auth';
      const endpoint = authMode === 'login' ? 'login' : 'register';
      
      const requestData = authMode === 'login' 
        ? {
            email: formData.email,
            password: formData.password,
            role: selectedRole
          }
        : {
            name: formData.fullName,
            email: formData.email,
            password: formData.password,
            role: selectedRole,
            studentId: selectedRole === 'student' ? formData.studentId : undefined,
            department: formData.department,
            course: formData.course,
            semester: selectedRole === 'student' ? formData.semester : undefined
          };

      const response = await fetch(`${apiUrl}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Authentication failed');
      }

      const userData: User = {
        name: result.data.user.name,
        email: result.data.user.email,
        userType: result.data.user.role
      };
      
      // Store token in localStorage
      localStorage.setItem('token', result.data.token);
      
      setUser(userData);
      setCurrentView('dashboard');
      
      toast.success(
        authMode === 'login' 
          ? `Welcome back, ${userData.name}!` 
          : `Account created successfully! Welcome, ${userData.name}!`
      );
    } catch (error: any) {
      console.error('Authentication error:', error);
      toast.error(error.message || 'Authentication failed. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setCurrentView('role-selection');
    toast.success('You have been logged out successfully.');
  };

  const renderDashboard = () => {
    if (!user) return null;

    switch (user.userType) {
      case 'student':
        return <StudentAttendanceDashboard user={user} onLogout={handleLogout} />;
      case 'teacher':
        return <TeacherDashboard user={user} onLogout={handleLogout} />;
      case 'admin':
        return <AdminDashboard user={user} onLogout={handleLogout} />;
      default:
        return <StudentAttendanceDashboard user={user} onLogout={handleLogout} />;
    }
  };

  return (
    <div className="min-h-screen">
      {currentView === 'role-selection' && (
        <RoleSelectionPage 
          onRoleSelect={handleRoleSelect}
        />
      )}
      
      {(currentView === 'login' || currentView === 'signup') && (
        <PremiumAuthForm
          mode={authMode}
          role={selectedRole}
          onSubmit={handleAuthSubmit}
          onBack={handleBackToRoleSelection}
          onToggleMode={handleToggleAuthMode}
        />
      )}
      
      {currentView === 'dashboard' && renderDashboard()}
      
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'rgba(255, 255, 255, 0.9)',
            color: '#0D1B2A',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(12px)',
          },
        }}
      />
    </div>
  );
}