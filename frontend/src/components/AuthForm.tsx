import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { BookOpen, Eye, EyeOff, ArrowLeft, Check, X } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthFormProps {
  mode: 'login' | 'signup';
  onSubmit: (data: any) => void;
  onBack: () => void;
  onToggleMode: () => void;
}

export function AuthForm({ mode, onSubmit, onBack, onToggleMode }: AuthFormProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    role: '',
    confirmPassword: '',
    agreeToTerms: false
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationState, setValidationState] = useState<{[key: string]: 'valid' | 'invalid' | null}>({});

  const validateField = (field: string, value: string) => {
    let isValid = false;
    
    switch (field) {
      case 'email':
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        break;
      case 'password':
        isValid = value.length >= 8;
        break;
      case 'confirmPassword':
        isValid = value === formData.password;
        break;
      case 'fullName':
        isValid = value.trim().length >= 2;
        break;
      default:
        isValid = value.trim().length > 0;
    }
    
    setValidationState(prev => ({
      ...prev,
      [field]: value ? (isValid ? 'valid' : 'invalid') : null
    }));
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, userType: formData.role });
  };

  const getInputIcon = (field: string) => {
    const state = validationState[field];
    if (!state) return null;
    
    return state === 'valid' ? (
      <Check className="w-4 h-4 text-success" />
    ) : (
      <X className="w-4 h-4 text-destructive" />
    );
  };

  const getInputStyles = (field: string) => {
    const state = validationState[field];
    if (!state) return '';
    
    return state === 'valid' 
      ? 'border-success focus-visible:ring-success' 
      : 'border-destructive focus-visible:ring-destructive';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gradient-start to-gradient-end flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="space-y-4 pb-6">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="p-2 hover:bg-neutral-light"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-electric-blue rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl text-gradient-start">EduPlatform</span>
              </div>
              <div className="w-10" /> {/* Spacer */}
            </div>
            
            <div className="text-center">
              <CardTitle className="text-2xl text-gradient-start">
                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </CardTitle>
              <CardDescription className="text-base mt-2">
                {mode === 'login' 
                  ? 'Sign in to continue your learning journey'
                  : 'Join thousands of learners worldwide'
                }
              </CardDescription>
            </div>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                  className="space-y-2"
                >
                  <Label htmlFor="fullName">Full Name</Label>
                  <div className="relative">
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      className={`pr-10 ${getInputStyles('fullName')}`}
                      required
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {getInputIcon('fullName')}
                    </div>
                  </div>
                  {validationState.fullName === 'invalid' && (
                    <p className="text-sm text-destructive">Name must be at least 2 characters</p>
                  )}
                </motion.div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`pr-10 ${getInputStyles('email')}`}
                    required
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {getInputIcon('email')}
                  </div>
                </div>
                {validationState.email === 'invalid' && (
                  <p className="text-sm text-destructive">Please enter a valid email address</p>
                )}
              </div>
              
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                  className="space-y-2"
                >
                  <Label htmlFor="role">I am a...</Label>
                  <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="teacher">Teacher</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </motion.div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className={`pr-20 ${getInputStyles('password')}`}
                    required
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-2">
                    {getInputIcon('password')}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="p-0 h-auto hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                {mode === 'signup' && validationState.password === 'invalid' && (
                  <p className="text-sm text-destructive">Password must be at least 8 characters</p>
                )}
              </div>
              
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                  className="space-y-2"
                >
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className={`pr-20 ${getInputStyles('confirmPassword')}`}
                      required
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-2">
                      {getInputIcon('confirmPassword')}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  {validationState.confirmPassword === 'invalid' && (
                    <p className="text-sm text-destructive">Passwords do not match</p>
                  )}
                </motion.div>
              )}
              
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                  className="flex items-center space-x-2 pt-2"
                >
                  <Checkbox
                    id="terms"
                    checked={formData.agreeToTerms}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, agreeToTerms: checked as boolean }))
                    }
                  />
                  <Label htmlFor="terms" className="text-sm leading-relaxed">
                    I agree to the{' '}
                    <a href="#" className="text-electric-blue hover:underline">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-electric-blue hover:underline">Privacy Policy</a>
                  </Label>
                </motion.div>
              )}
              
              <Button
                type="submit"
                className="w-full bg-electric-blue hover:bg-electric-blue/90 text-white py-6 text-base rounded-xl"
                disabled={mode === 'signup' && !formData.agreeToTerms}
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
              
              {mode === 'login' && (
                <div className="text-center">
                  <Button
                    type="button"
                    variant="link"
                    className="text-electric-blue hover:underline p-0"
                  >
                    Forgot your password?
                  </Button>
                </div>
              )}
            </form>
            
            <div className="mt-6 pt-6 border-t border-border text-center">
              <p className="text-muted-foreground">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
              </p>
              <Button
                type="button"
                variant="link"
                onClick={onToggleMode}
                className="text-electric-blue hover:underline p-0 mt-1"
              >
                {mode === 'login' ? 'Sign up for free' : 'Sign in instead'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}