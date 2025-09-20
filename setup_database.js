const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase configuration missing!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupDatabase() {
  console.log('🚀 Setting up IntelliAttend database...\n');

  try {
    // Test connection
    console.log('1. Testing Supabase connection...');
    const { data: testData, error: testError } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (testError && testError.code === 'PGRST116') {
      console.log('✅ Connected to Supabase successfully');
    } else if (testError) {
      console.log('⚠️  Connection test failed:', testError.message);
    } else {
      console.log('✅ Connected to Supabase successfully');
    }

    // Create Users table
    console.log('\n2. Creating users table...');
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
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
    `;

    const { error: usersError } = await supabase.rpc('exec_sql', { sql: createUsersTable });
    if (usersError) {
      console.log('⚠️  Users table might already exist or error:', usersError.message);
    } else {
      console.log('✅ Users table created successfully');
    }

    // Create Sessions table
    console.log('\n3. Creating sessions table...');
    const createSessionsTable = `
      CREATE TABLE IF NOT EXISTS sessions (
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
    `;

    const { error: sessionsError } = await supabase.rpc('exec_sql', { sql: createSessionsTable });
    if (sessionsError) {
      console.log('⚠️  Sessions table might already exist or error:', sessionsError.message);
    } else {
      console.log('✅ Sessions table created successfully');
    }

    // Create Attendance table
    console.log('\n4. Creating attendance table...');
    const createAttendanceTable = `
      CREATE TABLE IF NOT EXISTS attendance (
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
    `;

    const { error: attendanceError } = await supabase.rpc('exec_sql', { sql: createAttendanceTable });
    if (attendanceError) {
      console.log('⚠️  Attendance table might already exist or error:', attendanceError.message);
    } else {
      console.log('✅ Attendance table created successfully');
    }

    // Create indexes
    console.log('\n5. Creating indexes...');
    const createIndexes = `
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_student_id ON users(student_id);
      CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
      CREATE INDEX IF NOT EXISTS idx_sessions_teacher ON sessions(teacher);
      CREATE INDEX IF NOT EXISTS idx_sessions_scheduled_date ON sessions(scheduled_date);
      CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
      CREATE INDEX IF NOT EXISTS idx_sessions_enrolled_students ON sessions USING GIN(enrolled_students);
      CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student);
      CREATE INDEX IF NOT EXISTS idx_attendance_session ON attendance(session);
      CREATE INDEX IF NOT EXISTS idx_attendance_marked_at ON attendance(marked_at);
      CREATE INDEX IF NOT EXISTS idx_attendance_student_session ON attendance(student, session);
    `;

    const { error: indexError } = await supabase.rpc('exec_sql', { sql: createIndexes });
    if (indexError) {
      console.log('⚠️  Indexes might already exist or error:', indexError.message);
    } else {
      console.log('✅ Indexes created successfully');
    }

    // Create admin user
    console.log('\n6. Creating admin user...');
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const { data: adminUser, error: adminError } = await supabase
      .from('users')
      .insert([{
        name: 'Admin User',
        email: 'admin@intelliattend.com',
        password: hashedPassword,
        role: 'admin',
        is_active: true
      }])
      .select()
      .single();

    if (adminError && adminError.code === '23505') {
      console.log('✅ Admin user already exists');
    } else if (adminError) {
      console.log('⚠️  Error creating admin user:', adminError.message);
    } else {
      console.log('✅ Admin user created successfully');
      console.log('   Email: admin@intelliattend.com');
      console.log('   Password: admin123');
    }

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Start your backend server: npm run server');
    console.log('2. Start your frontend: cd frontend && npm run dev');
    console.log('3. Access the app at: http://localhost:3000');
    console.log('4. Login with admin credentials or create a new account');

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('\n📝 Manual setup required:');
    console.log('1. Go to your Supabase dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Run the SQL commands from SUPABASE_SETUP.md');
  }
}

setupDatabase();
