import axios from "axios";

// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_BASE = "https://tutor-platform-backend.vercel.app/api";
const UPLOADS_BASE =
  // import.meta.env.VITE_UPLOADS_URL || "http://localhost:5000";
  "https://tutor-platform-backend.vercel.app";
const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tutor_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global 401 handler
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("tutor_token");
      localStorage.removeItem("tutor_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export const getFileUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob:")) return path;
  return `${UPLOADS_BASE}${path}`;
};

// ---------- Auth ----------
export const authApi = {
  register: (formData) =>
    api.post("/auth/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  login: (data) => api.post("/auth/login", data),
  verifyEmail: (token) => api.get(`/auth/verify?token=${token}`),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  resetPassword: (token, new_password) =>
    api.post("/auth/reset-password", { token, new_password }),
  /** Full profile: user + certificates (tutor) + children (parent) */
  getMe: () => api.get("/auth/me"),
  updateProfile: (formData) =>
    api.put("/auth/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteCertificate: (certId) =>
    api.delete(`/auth/tutor/certificates/${certId}`),
};

// ---------- Quizzes ----------
export const quizApi = {
  getAll: () => api.get("/quizzes"),
  getDetails: (quizId) => api.get(`/quizzes/${quizId}`),
  submit: (quizId, answers) =>
    api.post(`/quizzes/${quizId}/submit`, { answers }),
  create: (data) => api.post("/quizzes", data),
  delete: (quizId) => api.delete(`/quizzes/${quizId}`),
  addQuestion: (quizId, formData) =>
    api.post(`/quizzes/${quizId}/questions`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  editQuestion: (questionId, formData) =>
    api.put(`/quizzes/questions/${questionId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteQuestion: (questionId) =>
    api.delete(`/quizzes/questions/${questionId}`),
};

// ---------- Tutor Requests ----------
export const requestApi = {
  create: (data) => api.post("/tutor-requests/request", data),
  getMyRequests: () => api.get("/tutor-requests/my-requests"),
  getTutorAssignments: () => api.get("/tutor-requests/tutor/assignments"),
  respondToAssignment: (requestId, action) =>
    api.put(`/tutor-requests/tutor/assignments/${requestId}`, { action }),
  getFilteredTutors: (params) =>
    api.get("/tutor-requests/admin/tutors", { params }),
  getTutorDetails: (tutorId) =>
    api.get(`/tutor-requests/admin/tutors/${tutorId}`),
  assignTutor: (requestId, tutorId) =>
    api.post(`/tutor-requests/admin/requests/${requestId}/assign`, {
      tutor_id: tutorId,
    }),
  getRequestDetails: (requestId) =>
    api.get(`/tutor-requests/admin/requests/${requestId}`),
  getAllTutors: () => api.get("/tutor-requests/admin/all-tutors"),
  /** Tutor only: list own certificates */
  getMyCertificates: () => api.get("/auth/tutor/certificates"),
};

// ---------- Assessments ----------
export const assessmentApi = {
  getByRequest: (requestId) => api.get(`/assessments/${requestId}`),
  updateTutor: (assessmentId, data) =>
    api.put(`/assessments/tutor/${assessmentId}`, data),
  updateClient: (assessmentId, data) =>
    api.put(`/assessments/client/${assessmentId}`, data),
  getAdminReport: (requestId) =>
    api.get(`/assessments/admin/report/${requestId}`),
};

// ---------- Admin Management ----------
export const adminApi = {
  getAllRequests: () => api.get("/admin-management/requests"),
  updateAppointmentStatus: (requestId, appointment_status) =>
    api.put(`/admin-management/requests/${requestId}/appointment-status`, {
      appointment_status,
    }),
  updatePaymentStatus: (requestId, payment_status) =>
    api.put(`/admin-management/requests/${requestId}/payment-status`, {
      payment_status,
    }),
  /** Students & parents with passport photos */
  getClients: (params) => api.get("/admin-management/clients", { params }),
};

export default api;
