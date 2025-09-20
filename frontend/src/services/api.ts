const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async register(userData: any) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: { email: string; password: string }) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  async updateProfile(profileData: any) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // User endpoints
  async getUsers(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request(`/users${queryString}`);
  }

  async getUser(id: string) {
    return this.request(`/users/${id}`);
  }

  async updateUser(id: string, userData: any) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id: string) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleUserStatus(id: string) {
    return this.request(`/users/${id}/toggle-status`, {
      method: 'POST',
    });
  }

  async getUserStats() {
    return this.request('/users/stats/overview');
  }

  // Session endpoints
  async getSessions(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request(`/sessions${queryString}`);
  }

  async getSession(id: string) {
    return this.request(`/sessions/${id}`);
  }

  async createSession(sessionData: any) {
    return this.request('/sessions', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
  }

  async updateSession(id: string, sessionData: any) {
    return this.request(`/sessions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(sessionData),
    });
  }

  async deleteSession(id: string) {
    return this.request(`/sessions/${id}`, {
      method: 'DELETE',
    });
  }

  async enrollInSession(id: string) {
    return this.request(`/sessions/${id}/enroll`, {
      method: 'POST',
    });
  }

  async unenrollFromSession(id: string) {
    return this.request(`/sessions/${id}/unenroll`, {
      method: 'POST',
    });
  }

  async startSession(id: string) {
    return this.request(`/sessions/${id}/start`, {
      method: 'POST',
    });
  }

  async endSession(id: string) {
    return this.request(`/sessions/${id}/end`, {
      method: 'POST',
    });
  }

  // Attendance endpoints
  async markAttendance(attendanceData: any) {
    return this.request('/attendance/mark', {
      method: 'POST',
      body: JSON.stringify(attendanceData),
    });
  }

  async getSessionAttendance(sessionId: string, params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request(`/attendance/session/${sessionId}${queryString}`);
  }

  async getStudentAttendance(studentId: string, params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request(`/attendance/student/${studentId}${queryString}`);
  }

  async getMyAttendance(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request(`/attendance/my-attendance${queryString}`);
  }

  async updateAttendance(id: string, attendanceData: any) {
    return this.request(`/attendance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(attendanceData),
    });
  }

  async deleteAttendance(id: string) {
    return this.request(`/attendance/${id}`, {
      method: 'DELETE',
    });
  }

  // Face Recognition endpoints
  async registerFace(faceData: FormData) {
    return this.request('/face-recognition/register-face', {
      method: 'POST',
      headers: {
        // Don't set Content-Type for FormData
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: faceData,
    });
  }

  async recognizeFace(faceData: FormData) {
    return this.request('/face-recognition/recognize', {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: faceData,
    });
  }

  async verifyAttendance(faceData: FormData) {
    return this.request('/face-recognition/verify-attendance', {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: faceData,
    });
  }

  async getFaceRecognitionStatus() {
    return this.request('/face-recognition/status');
  }

  // Location endpoints
  async verifyLocation(locationData: any) {
    return this.request('/location/verify', {
      method: 'POST',
      body: JSON.stringify(locationData),
    });
  }

  async geocodeLocation(lat: number, lng: number) {
    return this.request('/location/geocode', {
      method: 'POST',
      body: JSON.stringify({ latitude: lat, longitude: lng }),
    });
  }

  async reverseGeocode(address: string) {
    return this.request('/location/reverse-geocode', {
      method: 'POST',
      body: JSON.stringify({ address }),
    });
  }

  // Google Meet endpoints
  async createMeeting(meetingData: any) {
    return this.request('/meet/create-meeting', {
      method: 'POST',
      body: JSON.stringify(meetingData),
    });
  }

  async joinMeeting(meetingData: any) {
    return this.request('/meet/join-meeting', {
      method: 'POST',
      body: JSON.stringify(meetingData),
    });
  }

  async getMeetingStatus(meetingId: string) {
    return this.request(`/meet/meeting-status/${meetingId}`);
  }

  async endMeeting(meetingData: any) {
    return this.request('/meet/end-meeting', {
      method: 'POST',
      body: JSON.stringify(meetingData),
    });
  }
}

export const apiService = new ApiService(API_BASE_URL);
export default apiService;
