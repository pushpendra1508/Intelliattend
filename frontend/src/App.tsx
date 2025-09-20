import { useState, useEffect } from 'react';
import { RoleSelectionPage } from './components/RoleSelectionPage';
import { PremiumAuthForm } from './components/PremiumAuthForm';
import { StudentAttendanceDashboard } from './components/StudentAttendanceDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner@2.0.3";
import { AuthContext, useAuth, useAuthProvider } from './hooks/useAuth';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  studentId?: string;
  department?: string;
  course?: string;
  semester?: number;
  isActive: boolean;
  lastLogin?: string;
  preferences: {
    notifications: {
      email: boolean;
      push: boolean;
    };
    theme: 'light' | 'dark';
  };
}

function AppContent() {
  const { user, loading, login, register, logout } = useAuth();
  const [currentView, setCurrentView] = useState<'role-selection' | 'login' | 'signup' | 'dashboard'>('role-selection');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin'>('student');

  useEffect(() => {
    if (user) {
      setCurrentView('dashboard');
    } else if (!loading) {
      setCurrentView('role-selection');
    }
  }, [user, loading]);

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
      if (authMode === 'login') {
        await login(formData.email, formData.password);
        toast.success(`Welcome back, ${formData.email}!`);
      } else {
        const userData = {
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
          role: selectedRole,
          studentId: formData.studentId,
          department: formData.department,
          course: formData.course,
          semester: formData.semester
        };
        await register(userData);
        toast.success(`Account created successfully! Welcome, ${formData.fullName}!`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out successfully.');
  };

  const renderDashboard = () => {
    if (!user) return null;

    switch (user.role) {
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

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

export default function App() {
  const authProvider = useAuthProvider();
  
  return (
    <AuthContext.Provider value={authProvider}>
      <AppContent />
    </AuthContext.Provider>
  );
}