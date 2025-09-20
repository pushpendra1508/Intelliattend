const https = require('https');

// Your Supabase credentials
const supabaseUrl = 'https://elqiobhvrmjjycvuhrmf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVscWlvYmh2cm1qanljdnVocm1mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgzMDY0OTYsImV4cCI6MjA3Mzg4MjQ5Nn0.pOC4VNty-S6ofOnUDnu6ZvUnIyzGO1v6jsrZ9bYk5kI';

async function createTables() {
  console.log('🚀 Creating IntelliAttend database tables...\n');

  // SQL commands to create tables
  const sqlCommands = [
    `CREATE TABLE IF NOT EXISTS users (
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
    );`,
    
    `CREATE TABLE IF NOT EXISTS sessions (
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
    );`,
    
    `CREATE TABLE IF NOT EXISTS attendance (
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
    );`
  ];

  // Create tables using Supabase REST API
  for (let i = 0; i < sqlCommands.length; i++) {
    const tableName = ['users', 'sessions', 'attendance'][i];
    console.log(`Creating ${tableName} table...`);
    
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify({ sql: sqlCommands[i] })
      });

      if (response.ok) {
        console.log(`✅ ${tableName} table created successfully`);
      } else {
        console.log(`⚠️  ${tableName} table might already exist`);
      }
    } catch (error) {
      console.log(`⚠️  ${tableName} table creation failed:`, error.message);
    }
  }

  // Create admin user
  console.log('\nCreating admin user...');
  try {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const response = await fetch(`${supabaseUrl}/rest/v1/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({
        name: 'Admin User',
        email: 'admin@intelliattend.com',
        password: hashedPassword,
        role: 'admin',
        is_active: true
      })
    });

    if (response.ok) {
      console.log('✅ Admin user created successfully');
      console.log('   Email: admin@intelliattend.com');
      console.log('   Password: admin123');
    } else {
      console.log('⚠️  Admin user might already exist');
    }
  } catch (error) {
    console.log('⚠️  Error creating admin user:', error.message);
  }

  console.log('\n🎉 Database setup completed!');
  console.log('\n📝 Next steps:');
  console.log('1. Start your backend server: npm run server');
  console.log('2. Start your frontend: cd frontend && npm run dev');
  console.log('3. Access the app at: http://localhost:3000');
}

createTables();
