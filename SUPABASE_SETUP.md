# Supabase Setup Guide for IntelliAttend

## 1. Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up/Login to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: IntelliAttend
   - **Database Password**: Create a strong password
   - **Region**: Choose closest to your location
6. Click "Create new project"

## 2. Get API Keys

1. Go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (e.g., `https://your-project.supabase.co`)
   - **anon public** key (starts with `eyJ...`)

## 3. Update Environment Variables

Update your `.env` file with your Supabase credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Create Database Tables

Run these SQL commands in your Supabase SQL Editor:

### Users Table
```sql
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

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_student_id ON users(student_id);
CREATE INDEX idx_users_role ON users(role);
```

### Sessions Table
```sql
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

-- Create indexes
CREATE INDEX idx_sessions_teacher ON sessions(teacher);
CREATE INDEX idx_sessions_scheduled_date ON sessions(scheduled_date);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_sessions_enrolled_students ON sessions USING GIN(enrolled_students);
```

### Attendance Table
```sql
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

-- Create indexes
CREATE INDEX idx_attendance_student ON attendance(student);
CREATE INDEX idx_attendance_session ON attendance(session);
CREATE INDEX idx_attendance_marked_at ON attendance(marked_at);
CREATE INDEX idx_attendance_student_session ON attendance(student, session);
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Users can update their own data
CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Teachers can read sessions they created
CREATE POLICY "Teachers can read own sessions" ON sessions
  FOR SELECT USING (auth.uid()::text = teacher::text);

-- Students can read sessions they're enrolled in
CREATE POLICY "Students can read enrolled sessions" ON sessions
  FOR SELECT USING (auth.uid()::text = ANY(enrolled_students));

-- Teachers can read attendance for their sessions
CREATE POLICY "Teachers can read session attendance" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sessions 
      WHERE sessions.id = attendance.session 
      AND sessions.teacher::text = auth.uid()::text
    )
  );

-- Students can read their own attendance
CREATE POLICY "Students can read own attendance" ON attendance
  FOR SELECT USING (auth.uid()::text = student::text);
```

## 5. Test Connection

After setting up the tables and environment variables, restart your backend server:

```bash
npm run server
```

You should see:
```
✅ Supabase connected successfully
🚀 Server running on port 5000
```

## 6. Create Admin User

You can create an admin user directly in Supabase or through the API. Here's a sample admin user:

```sql
INSERT INTO users (name, email, password, role, is_active) 
VALUES (
  'Admin User', 
  'admin@intelliattend.com', 
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', -- password: admin123
  'admin', 
  true
);
```

## 7. Environment Variables Summary

Make sure your `.env` file contains:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Supabase Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# Google APIs
GOOGLE_MAPS_API_KEY=AIzaSyAE-oDflF3zlg6OeZLWEqXX7tIGEgdInmw
GOOGLE_MEET_API_KEY=AIzaSyB2T3U9Pj_sVKO373orHNkrntk_orPWCM0

# Face Recognition API
FACE_RECOGNITION_API_URL=http://localhost:8000
```

## 8. Troubleshooting

### Common Issues:

1. **"Invalid API key"**: Check your SUPABASE_ANON_KEY
2. **"Table doesn't exist"**: Make sure you ran all the SQL commands
3. **"Permission denied"**: Check your RLS policies
4. **"Connection failed"**: Verify your SUPABASE_URL

### Testing Queries:

```sql
-- Test users table
SELECT * FROM users LIMIT 5;

-- Test sessions table  
SELECT * FROM sessions LIMIT 5;

-- Test attendance table
SELECT * FROM attendance LIMIT 5;
```

Your IntelliAttend application is now ready to use with Supabase! 🎉
