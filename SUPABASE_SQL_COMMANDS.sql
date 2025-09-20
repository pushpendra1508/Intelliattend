-- IntelliAttend Database Setup
-- Copy and paste these commands in your Supabase SQL Editor

-- 1. Create Users Table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
  student_id VARCHAR(50) UNIQUE,
  department VARCHAR(255),
  course VARCHAR(255),
  semester INTEGER CHECK (semester >= 1 AND semester <= 8),
  face_encoding TEXT,
  profile_image TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  preferences JSONB DEFAULT '{"notifications": {"email": true, "push": true}, "theme": "light"}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create Sessions Table
CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  teacher UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  scheduled_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  duration INTEGER NOT NULL,
  location JSONB NOT NULL,
  meet_details JSONB,
  enrolled_students UUID[] DEFAULT '{}',
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
  attendance_required BOOLEAN DEFAULT true,
  face_recognition_required BOOLEAN DEFAULT true,
  gps_required BOOLEAN DEFAULT true,
  settings JSONB DEFAULT '{"allowLateAttendance": true, "lateThreshold": 15, "maxAbsences": 3}',
  attendance_stats JSONB DEFAULT '{"totalEnrolled": 0, "present": 0, "late": 0, "absent": 0}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Attendance Table
CREATE TABLE attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  marked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  location JSONB NOT NULL,
  face_recognition_data JSONB,
  status VARCHAR(20) DEFAULT 'present' CHECK (status IN ('present', 'late', 'absent', 'excused')),
  notes TEXT,
  marked_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_online BOOLEAN DEFAULT false,
  meet_link TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student, session)
);

-- 4. Create Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_student_id ON users(student_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_sessions_teacher ON sessions(teacher);
CREATE INDEX idx_sessions_scheduled_date ON sessions(scheduled_date);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_sessions_enrolled_students ON sessions USING GIN(enrolled_students);
CREATE INDEX idx_attendance_student ON attendance(student);
CREATE INDEX idx_attendance_session ON attendance(session);
CREATE INDEX idx_attendance_marked_at ON attendance(marked_at);
CREATE INDEX idx_attendance_student_session ON attendance(student, session);

-- 5. Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- 6. Create RLS Policies
-- Users can read their own data
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Users can update their own data
CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Allow all operations for now (we'll restrict later)
CREATE POLICY "Allow all operations on users" ON users
  FOR ALL USING (true);

CREATE POLICY "Allow all operations on sessions" ON sessions
  FOR ALL USING (true);

CREATE POLICY "Allow all operations on attendance" ON attendance
  FOR ALL USING (true);

-- 7. Create Admin User
INSERT INTO users (name, email, password, role, is_active) 
VALUES (
  'Admin User', 
  'admin@intelliattend.com', 
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', -- password: admin123
  'admin', 
  true
);

-- 8. Create Sample Teacher
INSERT INTO users (name, email, password, role, is_active, department, course) 
VALUES (
  'John Teacher', 
  'teacher@intelliattend.com', 
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', -- password: admin123
  'teacher', 
  true,
  'Computer Science',
  'Data Structures'
);

-- 9. Create Sample Student
INSERT INTO users (name, email, password, role, is_active, student_id, department, course, semester) 
VALUES (
  'Alice Student', 
  'student@intelliattend.com', 
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', -- password: admin123
  'student', 
  true,
  'STU001',
  'Computer Science',
  'Data Structures',
  3
);
