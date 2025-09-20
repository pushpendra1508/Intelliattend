const supabase = require('../utils/supabase');

class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role;
    this.studentId = data.student_id;
    this.department = data.department;
    this.course = data.course;
    this.semester = data.semester;
    this.faceEncoding = data.face_encoding;
    this.profileImage = data.profile_image;
    this.isActive = data.is_active;
    this.lastLogin = data.last_login;
    this.preferences = data.preferences;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  static async create(userData) {
    const { data, error } = await supabase
      .from('users')
      .insert([{
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role,
        student_id: userData.studentId,
        department: userData.department,
        course: userData.course,
        semester: userData.semester,
        face_encoding: userData.faceEncoding,
        profile_image: userData.profileImage,
        is_active: userData.isActive !== undefined ? userData.isActive : true,
        last_login: userData.lastLogin,
        preferences: userData.preferences || {
          notifications: { email: true, push: true },
          theme: 'light'
        }
      }])
      .select()
      .single();

    if (error) throw error;
    return new User(data);
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return new User(data);
  }

  static async findOne(query) {
    let supabaseQuery = supabase.from('users').select('*');
    
    if (query.email) {
      supabaseQuery = supabaseQuery.eq('email', query.email);
    }
    if (query.studentId) {
      supabaseQuery = supabaseQuery.eq('student_id', query.studentId);
    }
    if (query.role) {
      supabaseQuery = supabaseQuery.eq('role', query.role);
    }

    const { data, error } = await supabaseQuery.single();
    
    if (error) return null;
    return new User(data);
  }

  static async find(query = {}) {
    let supabaseQuery = supabase.from('users').select('*');
    
    if (query.role) {
      supabaseQuery = supabaseQuery.eq('role', query.role);
    }
    if (query.department) {
      supabaseQuery = supabaseQuery.ilike('department', `%${query.department}%`);
    }
    if (query.course) {
      supabaseQuery = supabaseQuery.ilike('course', `%${query.course}%`);
    }
    if (query.search) {
      supabaseQuery = supabaseQuery.or(`name.ilike.%${query.search}%,email.ilike.%${query.search}%,student_id.ilike.%${query.search}%`);
    }

    const { data, error } = await supabaseQuery
      .order('created_at', { ascending: false })
      .range(query.skip || 0, (query.skip || 0) + (query.limit || 50) - 1);

    if (error) throw error;
    return data.map(user => new User(user));
  }

  static async countDocuments(query = {}) {
    let supabaseQuery = supabase.from('users').select('*', { count: 'exact', head: true });
    
    if (query.role) {
      supabaseQuery = supabaseQuery.eq('role', query.role);
    }
    if (query.department) {
      supabaseQuery = supabaseQuery.ilike('department', `%${query.department}%`);
    }
    if (query.course) {
      supabaseQuery = supabaseQuery.ilike('course', `%${query.course}%`);
    }
    if (query.search) {
      supabaseQuery = supabaseQuery.or(`name.ilike.%${query.search}%,email.ilike.%${query.search}%,student_id.ilike.%${query.search}%`);
    }

    const { count, error } = await supabaseQuery;
    if (error) throw error;
    return count;
  }

  async save() {
    const updateData = {
      name: this.name,
      email: this.email,
      password: this.password,
      role: this.role,
      student_id: this.studentId,
      department: this.department,
      course: this.course,
      semester: this.semester,
      face_encoding: this.faceEncoding,
      profile_image: this.profileImage,
      is_active: this.isActive,
      last_login: this.lastLogin,
      preferences: this.preferences,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', this.id)
      .select()
      .single();

    if (error) throw error;
    return new User(data);
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    const { data, error } = await supabase
      .from('users')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return new User(data);
  }

  static async findByIdAndDelete(id) {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  async comparePassword(candidatePassword) {
    const bcrypt = require('bcryptjs');
    return bcrypt.compare(candidatePassword, this.password);
  }

  toJSON() {
    const user = { ...this };
    delete user.password;
    return user;
  }
}

module.exports = User;