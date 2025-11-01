import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  register: (userData: { email: string; username: string; password: string; native_language: string; target_language: string }) =>
    api.post('/auth/register', userData),
  
  logout: () => api.post('/auth/logout'),
  
  getProfile: () => api.get('/auth/profile'),
};

// RL Engine API
export const rlAPI = {
  processResponse: (responseData: any) =>
    api.post('/rl/process-response', responseData),
  
  getUserState: (userId: number) =>
    api.get(`/rl/user-state/${userId}`),
  
  startSession: (userId: number) =>
    api.post(`/rl/start-session/${userId}`),
  
  endSession: (sessionId: number) =>
    api.post(`/rl/end-session/${sessionId}`),
  
  getRecommendations: (userId: number) =>
    api.get(`/rl/recommendations/${userId}`),
  
  updateModel: () =>
    api.post('/rl/update-model'),
};

// Exercises API
export const exercisesAPI = {
  getExercises: (params: { language: string; difficulty?: number; type?: string; limit?: number }) =>
    api.get('/exercises', { params }),
  
  getExercise: (id: number) =>
    api.get(`/exercises/${id}`),
  
  submitAnswer: (exerciseId: number, answer: any) =>
    api.post(`/exercises/${exerciseId}/submit`, { answer }),
};

// Progress API
export const progressAPI = {
  getUserProgress: (userId: number) =>
    api.get(`/progress/user/${userId}`),
  
  getAnalytics: (userId: number, days?: number) =>
    api.get(`/progress/analytics/${userId}`, { params: { days } }),
  
  updateProgress: (userId: number, progressData: any) =>
    api.post(`/progress/update/${userId}`, progressData),
  
  getBadges: (userId: number) =>
    api.get(`/progress/badges/${userId}`),
  
  getLeaderboard: (language: string) =>
    api.get(`/progress/leaderboard/${language}`),
};

export default api;
