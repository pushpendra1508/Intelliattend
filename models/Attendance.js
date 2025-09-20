const supabase = require('../utils/supabase');

class Attendance {
  constructor(data) {
    this.id = data.id;
    this.student = data.student;
    this.session = data.session;
    this.markedAt = data.marked_at;
    this.location = data.location;
    this.faceRecognitionData = data.face_recognition_data;
    this.status = data.status;
    this.notes = data.notes;
    this.markedBy = data.marked_by;
    this.isOnline = data.is_online;
    this.meetLink = data.meet_link;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  static async create(attendanceData) {
    const { data, error } = await supabase
      .from('attendance')
      .insert([{
        student: attendanceData.student,
        session: attendanceData.session,
        marked_at: attendanceData.markedAt || new Date().toISOString(),
        location: attendanceData.location,
        face_recognition_data: attendanceData.faceRecognitionData,
        status: attendanceData.status || 'present',
        notes: attendanceData.notes,
        marked_by: attendanceData.markedBy,
        is_online: attendanceData.isOnline || false,
        meet_link: attendanceData.meetLink
      }])
      .select()
      .single();

    if (error) throw error;
    return new Attendance(data);
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('attendance')
      .select(`
        *,
        student:users!attendance_student_fkey(id, name, email, student_id),
        session:sessions!attendance_session_fkey(id, title, course, subject, scheduled_date, start_time, end_time),
        markedBy:users!attendance_marked_by_fkey(id, name, email)
      `)
      .eq('id', id)
      .single();

    if (error) return null;
    return new Attendance(data);
  }

  static async find(query = {}) {
    let supabaseQuery = supabase.from('attendance').select(`
      *,
      student:users!attendance_student_fkey(id, name, email, student_id),
      session:sessions!attendance_session_fkey(id, title, course, subject, scheduled_date, start_time, end_time),
      markedBy:users!attendance_marked_by_fkey(id, name, email)
    `);

    if (query.student) {
      supabaseQuery = supabaseQuery.eq('student', query.student);
    }
    if (query.session) {
      supabaseQuery = supabaseQuery.eq('session', query.session);
    }
    if (query.status) {
      supabaseQuery = supabaseQuery.eq('status', query.status);
    }
    if (query.markedAt) {
      if (query.markedAt.$gte) {
        supabaseQuery = supabaseQuery.gte('marked_at', query.markedAt.$gte);
      }
      if (query.markedAt.$lte) {
        supabaseQuery = supabaseQuery.lte('marked_at', query.markedAt.$lte);
      }
    }

    const { data, error } = await supabaseQuery
      .order('marked_at', { ascending: false })
      .range(query.skip || 0, (query.skip || 0) + (query.limit || 50) - 1);

    if (error) throw error;
    return data.map(attendance => new Attendance(attendance));
  }

  static async countDocuments(query = {}) {
    let supabaseQuery = supabase.from('attendance').select('*', { count: 'exact', head: true });

    if (query.student) {
      supabaseQuery = supabaseQuery.eq('student', query.student);
    }
    if (query.session) {
      supabaseQuery = supabaseQuery.eq('session', query.session);
    }
    if (query.status) {
      supabaseQuery = supabaseQuery.eq('status', query.status);
    }
    if (query.markedAt) {
      if (query.markedAt.$gte) {
        supabaseQuery = supabaseQuery.gte('marked_at', query.markedAt.$gte);
      }
      if (query.markedAt.$lte) {
        supabaseQuery = supabaseQuery.lte('marked_at', query.markedAt.$lte);
      }
    }

    const { count, error } = await supabaseQuery;
    if (error) throw error;
    return count;
  }

  static async findOne(query) {
    let supabaseQuery = supabase.from('attendance').select('*');

    if (query.student) {
      supabaseQuery = supabaseQuery.eq('student', query.student);
    }
    if (query.session) {
      supabaseQuery = supabaseQuery.eq('session', query.session);
    }

    const { data, error } = await supabaseQuery.single();
    
    if (error) return null;
    return new Attendance(data);
  }

  async save() {
    const updateData = {
      student: this.student,
      session: this.session,
      marked_at: this.markedAt,
      location: this.location,
      face_recognition_data: this.faceRecognitionData,
      status: this.status,
      notes: this.notes,
      marked_by: this.markedBy,
      is_online: this.isOnline,
      meet_link: this.meetLink,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('attendance')
      .update(updateData)
      .eq('id', this.id)
      .select()
      .single();

    if (error) throw error;
    return new Attendance(data);
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    const { data, error } = await supabase
      .from('attendance')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        student:users!attendance_student_fkey(id, name, email, student_id),
        session:sessions!attendance_session_fkey(id, title, course, subject, scheduled_date, start_time, end_time),
        markedBy:users!attendance_marked_by_fkey(id, name, email)
      `)
      .single();

    if (error) throw error;
    return new Attendance(data);
  }

  static async findByIdAndDelete(id) {
    const { error } = await supabase
      .from('attendance')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  static async aggregate(pipeline) {
    // For simple aggregation, we'll implement basic counting
    // More complex aggregations would need to be handled differently in Supabase
    const matchStage = pipeline.find(stage => stage.$match);
    const groupStage = pipeline.find(stage => stage.$group);
    
    if (matchStage && groupStage) {
      const query = { ...matchStage.$match };
      const groupBy = groupStage.$group._id;
      const countField = groupStage.count ? groupStage.count.$sum : 1;
      
      const { data, error } = await supabase
        .from('attendance')
        .select(groupBy, { count: 'exact' })
        .match(query);

      if (error) throw error;
      
      return data.map(item => ({
        _id: item[groupBy],
        count: item.count || 1
      }));
    }
    
    return [];
  }
}

module.exports = Attendance;