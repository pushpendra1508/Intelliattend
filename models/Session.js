const supabase = require('../utils/supabase');

class Session {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.teacher = data.teacher;
    this.course = data.course;
    this.subject = data.subject;
    this.scheduledDate = data.scheduled_date;
    this.startTime = data.start_time;
    this.endTime = data.end_time;
    this.duration = data.duration;
    this.location = data.location;
    this.meetDetails = data.meet_details;
    this.enrolledStudents = data.enrolled_students || [];
    this.status = data.status;
    this.attendanceRequired = data.attendance_required;
    this.faceRecognitionRequired = data.face_recognition_required;
    this.gpsRequired = data.gps_required;
    this.settings = data.settings;
    this.attendanceStats = data.attendance_stats;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  static async create(sessionData) {
    const { data, error } = await supabase
      .from('sessions')
      .insert([{
        title: sessionData.title,
        description: sessionData.description,
        teacher: sessionData.teacher,
        course: sessionData.course,
        subject: sessionData.subject,
        scheduled_date: sessionData.scheduledDate,
        start_time: sessionData.startTime,
        end_time: sessionData.endTime,
        duration: sessionData.duration,
        location: sessionData.location,
        meet_details: sessionData.meetDetails,
        enrolled_students: sessionData.enrolledStudents || [],
        status: sessionData.status || 'scheduled',
        attendance_required: sessionData.attendanceRequired !== undefined ? sessionData.attendanceRequired : true,
        face_recognition_required: sessionData.faceRecognitionRequired !== undefined ? sessionData.faceRecognitionRequired : true,
        gps_required: sessionData.gpsRequired !== undefined ? sessionData.gpsRequired : true,
        settings: sessionData.settings || {
          allowLateAttendance: true,
          lateThreshold: 15,
          maxAbsences: 3
        },
        attendance_stats: {
          totalEnrolled: 0,
          present: 0,
          late: 0,
          absent: 0
        }
      }])
      .select()
      .single();

    if (error) throw error;
    return new Session(data);
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('sessions')
      .select(`
        *,
        teacher:users!sessions_teacher_fkey(id, name, email),
        enrolledStudents:users!sessions_enrolled_students_fkey(id, name, email, student_id)
      `)
      .eq('id', id)
      .single();

    if (error) return null;
    return new Session(data);
  }

  static async find(query = {}) {
    let supabaseQuery = supabase.from('sessions').select(`
      *,
      teacher:users!sessions_teacher_fkey(id, name, email),
      enrolledStudents:users!sessions_enrolled_students_fkey(id, name, email, student_id)
    `);

    if (query.teacher) {
      supabaseQuery = supabaseQuery.eq('teacher', query.teacher);
    }
    if (query.status) {
      supabaseQuery = supabaseQuery.eq('status', query.status);
    }
    if (query.course) {
      supabaseQuery = supabaseQuery.ilike('course', `%${query.course}%`);
    }
    if (query.enrolledStudents) {
      supabaseQuery = supabaseQuery.contains('enrolled_students', [query.enrolledStudents]);
    }

    const { data, error } = await supabaseQuery
      .order('scheduled_date', { ascending: false })
      .range(query.skip || 0, (query.skip || 0) + (query.limit || 50) - 1);

    if (error) throw error;
    return data.map(session => new Session(session));
  }

  static async countDocuments(query = {}) {
    let supabaseQuery = supabase.from('sessions').select('*', { count: 'exact', head: true });

    if (query.teacher) {
      supabaseQuery = supabaseQuery.eq('teacher', query.teacher);
    }
    if (query.status) {
      supabaseQuery = supabaseQuery.eq('status', query.status);
    }
    if (query.course) {
      supabaseQuery = supabaseQuery.ilike('course', `%${query.course}%`);
    }
    if (query.enrolledStudents) {
      supabaseQuery = supabaseQuery.contains('enrolled_students', [query.enrolledStudents]);
    }

    const { count, error } = await supabaseQuery;
    if (error) throw error;
    return count;
  }

  async save() {
    const updateData = {
      title: this.title,
      description: this.description,
      teacher: this.teacher,
      course: this.course,
      subject: this.subject,
      scheduled_date: this.scheduledDate,
      start_time: this.startTime,
      end_time: this.endTime,
      duration: this.duration,
      location: this.location,
      meet_details: this.meetDetails,
      enrolled_students: this.enrolledStudents,
      status: this.status,
      attendance_required: this.attendanceRequired,
      face_recognition_required: this.faceRecognitionRequired,
      gps_required: this.gpsRequired,
      settings: this.settings,
      attendance_stats: this.attendanceStats,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('sessions')
      .update(updateData)
      .eq('id', this.id)
      .select()
      .single();

    if (error) throw error;
    return new Session(data);
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    const { data, error } = await supabase
      .from('sessions')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        teacher:users!sessions_teacher_fkey(id, name, email),
        enrolledStudents:users!sessions_enrolled_students_fkey(id, name, email, student_id)
      `)
      .single();

    if (error) throw error;
    return new Session(data);
  }

  static async findByIdAndDelete(id) {
    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }
}

module.exports = Session;