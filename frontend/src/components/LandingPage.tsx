import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { BookOpen, Users, TrendingUp, Shield, Clock, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface LandingPageProps {
  onLogin: () => void;
  onSignUp: () => void;
}

export function LandingPage({ onLogin, onSignUp }: LandingPageProps) {
  const [isHovered, setIsHovered] = useState(false);

  const features = [
    {
      icon: BookOpen,
      title: "Interactive Courses",
      description: "Engage with dynamic content, videos, and assignments designed for modern learning."
    },
    {
      icon: Users,
      title: "Collaborative Learning",
      description: "Connect with peers through discussions, group projects, and peer reviews."
    },
    {
      icon: TrendingUp,
      title: "Progress Tracking",
      description: "Monitor your learning journey with detailed analytics and performance insights."
    },
    {
      icon: Shield,
      title: "Secure Platform",
      description: "Your data is protected with enterprise-grade security and privacy controls."
    },
    {
      icon: Clock,
      title: "Flexible Schedule",
      description: "Learn at your own pace with 24/7 access to all course materials and resources."
    },
    {
      icon: Award,
      title: "Certified Learning",
      description: "Earn verified certificates and badges to showcase your achievements."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gradient-start to-gradient-end">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-electric-blue rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold text-gradient-start">EduPlatform</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">About</a>
            <a href="#support" className="text-muted-foreground hover:text-foreground transition-colors">Support</a>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="ghost" onClick={onLogin}>
              Log In
            </Button>
            <Button onClick={onSignUp} className="bg-electric-blue hover:bg-electric-blue/90">
              Sign Up
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <Badge className="bg-coral/10 text-coral border-coral/20 hover:bg-coral/20">
                  ✨ New: AI-Powered Learning Assistant
                </Badge>
                <h1 className="text-5xl lg:text-6xl text-white leading-tight">
                  Transform Your
                  <span className="block bg-gradient-to-r from-electric-blue to-coral bg-clip-text text-transparent">
                    Learning Journey
                  </span>
                </h1>
                <p className="text-xl text-neutral-light/80 leading-relaxed">
                  Experience the future of education with our comprehensive learning management platform. 
                  Designed for students, teachers, and institutions who demand excellence.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onHoverStart={() => setIsHovered(true)}
                  onHoverEnd={() => setIsHovered(false)}
                >
                  <Button 
                    size="lg" 
                    onClick={onSignUp}
                    className="bg-electric-blue hover:bg-electric-blue/90 text-white px-8 py-6 text-lg rounded-xl shadow-2xl shadow-electric-blue/25"
                  >
                    Start Learning Today
                    <motion.div
                      animate={{ x: isHovered ? 5 : 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      →
                    </motion.div>
                  </Button>
                </motion.div>
                
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-xl"
                >
                  Watch Demo
                </Button>
              </div>
              
              <div className="flex items-center space-x-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl text-white">50K+</div>
                  <div className="text-neutral-light/60 text-sm">Active Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl text-white">1,200+</div>
                  <div className="text-neutral-light/60 text-sm">Courses</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl text-white">98%</div>
                  <div className="text-neutral-light/60 text-sm">Satisfaction</div>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1753613648191-4771cf76f034?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBjbGFzc3Jvb20lMjBzdHVkZW50cyUyMGxlYXJuaW5nfGVufDF8fHx8MTc1ODIxMDY2OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Modern classroom with students learning"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gradient-start/60 to-transparent" />
              </div>
              
              {/* Floating Cards */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -right-4 bg-white rounded-xl p-4 shadow-xl"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-success rounded-full animate-pulse" />
                  <span className="text-sm">Live: 2.4K students online</span>
                </div>
              </motion.div>
              
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-xl"
              >
                <div className="text-sm text-muted-foreground">Course Progress</div>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex-1 bg-neutral-light rounded-full h-2">
                    <div className="bg-electric-blue h-2 rounded-full w-3/4" />
                  </div>
                  <span className="text-sm">75%</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-neutral-light">
        <div className="container mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl text-gradient-start mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our platform provides comprehensive tools and features designed to enhance your learning experience.
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow duration-300 border-0 shadow-sm">
                  <CardHeader>
                    <div className="w-14 h-14 bg-electric-blue/10 rounded-xl flex items-center justify-center mb-4">
                      <feature.icon className="w-7 h-7 text-electric-blue" />
                    </div>
                    <CardTitle className="text-gradient-start">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-electric-blue to-coral">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto space-y-8"
          >
            <h2 className="text-4xl lg:text-5xl text-white mb-6">
              Ready to Start Your Learning Adventure?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Join thousands of students, teachers, and institutions already transforming education with our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                onClick={onSignUp}
                className="bg-white text-electric-blue hover:bg-neutral-light px-8 py-6 text-lg rounded-xl"
              >
                Get Started Free
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-xl"
              >
                Schedule Demo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-start text-neutral-light py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-electric-blue rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl">EduPlatform</span>
              </div>
              <p className="text-neutral-light/60">
                Transforming education through innovative technology and personalized learning experiences.
              </p>
            </div>
            
            <div>
              <h4 className="mb-4">Platform</h4>
              <div className="space-y-2 text-neutral-light/60">
                <div>Courses</div>
                <div>Assignments</div>
                <div>Discussions</div>
                <div>Analytics</div>
              </div>
            </div>
            
            <div>
              <h4 className="mb-4">Support</h4>
              <div className="space-y-2 text-neutral-light/60">
                <div>Help Center</div>
                <div>Documentation</div>
                <div>Contact Us</div>
                <div>System Status</div>
              </div>
            </div>
            
            <div>
              <h4 className="mb-4">Company</h4>
              <div className="space-y-2 text-neutral-light/60">
                <div>About</div>
                <div>Careers</div>
                <div>Privacy</div>
                <div>Terms</div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-neutral-light/20 mt-12 pt-8 text-center text-neutral-light/60">
            <p>&copy; 2024 EduPlatform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}