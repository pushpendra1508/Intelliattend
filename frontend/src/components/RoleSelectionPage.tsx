import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { GraduationCap, Users, Shield, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface RoleSelectionPageProps {
  onRoleSelect: (role: 'student' | 'teacher' | 'admin') => void;
}

export function RoleSelectionPage({ onRoleSelect }: RoleSelectionPageProps) {
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);

  const roles = [
    {
      id: 'student',
      title: 'I am a Student',
      subtitle: 'Mark attendance and track your progress',
      icon: GraduationCap,
      color: '#4A4AFF',
      bgGradient: 'from-blue-600 to-purple-600',
      description: 'Access your attendance dashboard, mark daily attendance, and view your academic progress.'
    },
    {
      id: 'teacher',
      title: 'I am a Teacher',
      subtitle: 'Manage classes and track student attendance',
      icon: Users,
      color: '#008080',
      bgGradient: 'from-teal-600 to-cyan-600',
      description: 'Start sessions, view class reports, and manage student attendance records.'
    },
    {
      id: 'admin',
      title: 'I am an Admin',
      subtitle: 'Oversee the entire attendance system',
      icon: Shield,
      color: '#800000',
      bgGradient: 'from-red-800 to-red-600',
      description: 'Manage users, view comprehensive reports, and configure system settings.'
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background with overlay */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1586202690666-e1f32e218afe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB0ZWNoJTIwb2ZmaWNlJTIwZGFya3xlbnwxfHx8fDE3NTgyMTY5NzV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="Modern tech office"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-blue-900/90 to-purple-900/95" />
        
        {/* Animated background elements */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white/10 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6">
        {/* Logo and Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-3 mb-6">
            <div className="relative">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white font-['Poppins']">IntelliAttend</h1>
              <p className="text-blue-300 font-['Inter'] text-sm">Smart Attendance Management</p>
            </div>
          </div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-2xl font-semibold text-white mb-3 font-['Poppins']"
          >
            Choose Your Role
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-slate-300 text-lg font-['Inter'] max-w-md mx-auto"
          >
            Select your role to access your personalized dashboard and features
          </motion.p>
        </motion.div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl w-full">
          {roles.map((role, index) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.6,
                delay: 0.2 * index,
                ease: "easeOut"
              }}
              whileHover={{ 
                scale: 1.05,
                y: -10,
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.98 }}
              onHoverStart={() => setHoveredRole(role.id)}
              onHoverEnd={() => setHoveredRole(null)}
            >
              <Card 
                className="relative h-80 cursor-pointer border-0 overflow-hidden group"
                onClick={() => onRoleSelect(role.id as 'student' | 'teacher' | 'admin')}
              >
                {/* Glass background */}
                <div className="absolute inset-0 bg-white/10 backdrop-blur-lg border border-white/20" />
                
                {/* Gradient overlay on hover */}
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-br ${role.bgGradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300`}
                />
                
                <CardContent className="relative z-10 h-full flex flex-col items-center justify-center p-8 text-center">
                  {/* Icon */}
                  <motion.div
                    className="relative mb-6"
                    animate={hoveredRole === role.id ? { 
                      rotate: [0, -5, 5, 0],
                      scale: [1, 1.1, 1]
                    } : {}}
                    transition={{ duration: 0.5 }}
                  >
                    <div 
                      className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 shadow-2xl"
                      style={{ backgroundColor: role.color }}
                    >
                      <role.icon className="w-10 h-10 text-white" />
                    </div>
                    
                    {/* Glowing effect */}
                    <motion.div
                      className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ 
                        backgroundColor: role.color,
                        filter: 'blur(20px)',
                        transform: 'scale(1.2)'
                      }}
                    />
                  </motion.div>

                  {/* Content */}
                  <h3 className="text-2xl font-bold text-white mb-2 font-['Poppins']">
                    {role.title}
                  </h3>
                  <p className="text-slate-300 text-sm mb-4 font-['Inter']">
                    {role.subtitle}
                  </p>
                  <p className="text-slate-400 text-xs leading-relaxed mb-6 font-['Inter']">
                    {role.description}
                  </p>

                  {/* Hover button */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ 
                      opacity: hoveredRole === role.id ? 1 : 0,
                      y: hoveredRole === role.id ? 0 : 10
                    }}
                    transition={{ duration: 0.2 }}
                    className="absolute bottom-6 left-6 right-6"
                  >
                    <Button 
                      className="w-full h-12 font-semibold font-['Inter'] shadow-xl"
                      style={{ 
                        backgroundColor: role.color,
                        color: 'white'
                      }}
                    >
                      Get Started
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </motion.div>

                  {/* Ripple effect */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    initial={{ scale: 0, opacity: 1 }}
                    animate={hoveredRole === role.id ? { 
                      scale: 1.5, 
                      opacity: 0 
                    } : { scale: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    style={{ 
                      background: `radial-gradient(circle, ${role.color}40 0%, transparent 70%)`
                    }}
                  />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="mt-16 text-center"
        >
          <p className="text-slate-400 text-sm font-['Inter']">
            Secure • Reliable • Intelligent
          </p>
          <div className="flex items-center justify-center space-x-4 mt-4">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <p className="text-slate-500 text-xs font-['Inter']">System Status: Online</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}