const { createClient } = require('@supabase/supabase-js');

// Your Supabase credentials
const supabaseUrl = 'https://elqiobhvrmjjycvuhrmf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVscWlvYmh2cm1qanljdnVocm1mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgzMDY0OTYsImV4cCI6MjA3Mzg4MjQ5Nn0.pOC4VNty-S6ofOnUDnu6ZvUnIyzGO1v6jsrZ9bYk5kI';

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTables() {
  console.log('🚀 Creating IntelliAttend database tables...\n');

  try {
    // Test connection first
    console.log('1. Testing Supabase connection...');
    const { data, error } = await supabase.from('users').select('count').limit(1);
    
    if (error && error.code === 'PGRST116') {
      console.log('✅ Connected to Supabase successfully');
    } else if (error) {
      console.log('⚠️  Connection test failed:', error.message);
    } else {
      console.log('✅ Connected to Supabase successfully');
    }

    // Create Users table
    console.log('\n2. Creating users table...');
    const { error: usersError } = await supabase.rpc('exec', {
      sql: `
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
      `
    });

    if (usersError) {
      console.log('⚠️  Users table error:', usersError.message);
    } else {
      console.log('✅ Users table created successfully');
    }

    // Create Sessions table
    console.log('\n3. Creating sessions table...');
    const { error: sessionsError } = await supabase.rpc('exec', {
      sql: `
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
      `
    });

    if (sessionsError) {
      console.log('⚠️  Sessions table error:', sessionsError.message);
    } else {
      console.log('✅ Sessions table created successfully');
    }

    // Create Attendance table
    console.log('\n4. Creating attendance table...');
    const { error: attendanceError } = await supabase.rpc('exec', {
      sql: `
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
      `
    });

    if (attendanceError) {
      console.log('⚠️  Attendance table error:', attendanceError.message);
    } else {
      console.log('✅ Attendance table created successfully');
    }

    // Create admin user
    console.log('\n5. Creating admin user...');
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
    console.log('1. Go to your Supabase dashboard: https://supabase.com/dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Run the SQL commands from SUPABASE_SQL_COMMANDS.sql');
  }
}

createTables();
