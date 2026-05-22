import axios from "axios";

// Since Vite proxy is configured to route '/api' to 'http://127.0.0.1:8000',
// and when served directly by Django both run on the same port,
// a relative path '/api' is the perfect and most robust baseURL.
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Automatically attach Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("novacare_token");
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Automatically handle unauthorized access
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("novacare_token");
      localStorage.removeItem("novacare_user");
      // Trigger a page reload or state reset to prompt login
      window.dispatchEvent(new Event("auth-logout"));
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (username, password) => {
    const response = await api.post("/auth/login/", { username, password });
    if (response.data && response.data.token) {
      localStorage.setItem("novacare_token", response.data.token);
      localStorage.setItem("novacare_user", JSON.stringify(response.data.user));
    }
    return response.data;
  },
  logout: () => {
    localStorage.removeItem("novacare_token");
    localStorage.removeItem("novacare_user");
    window.dispatchEvent(new Event("auth-logout"));
  },
  getCurrentUser: async () => {
    const response = await api.get("/auth/me/");
    return response.data;
  },
};

export const staffAPI = {
  getAll: async () => {
    const response = await api.get("/staff/");
    return response.data;
  },
  create: async (staffData) => {
    const response = await api.post("/staff/", staffData);
    return response.data;
  },
  update: async (id, staffData) => {
    const response = await api.put(`/staff/${id}/`, staffData);
    return response.data;
  },
  deactivateDoctor: async (doctor_id) => {
    const response = await api.patch(`/doctors/${doctor_id}/deactivate/`);
    return response.data;
  },
};

export const patientAPI = {
  getAll: async () => {
    const response = await api.get("/patients/");
    return response.data;
  },
  create: async (patientData) => {
    const response = await api.post("/patients/", patientData);
    return response.data;
  },
  update: async (id, patientData) => {
    const response = await api.put(`/patients/${id}/`, patientData);
    return response.data;
  },
};

export const appointmentAPI = {
  getAll: async (params = {}) => {
    const response = await api.get("/appointments/", { params });
    return response.data;
  },
  create: async (appointmentData) => {
    const response = await api.post("/appointments/", appointmentData);
    return response.data;
  },
  update: async (id, appointmentData) => {
    const response = await api.put(`/appointments/${id}/`, appointmentData);
    return response.data;
  },
};

export const billingAPI = {
  getAll: async () => {
    const response = await api.get("/billing/");
    return response.data;
  },
  update: async (id, billingData) => {
    const response = await api.put(`/billing/${id}/`, billingData);
    return response.data;
  },
};

export const consultationAPI = {
  getAll: async () => {
    const response = await api.get("/consultations/");
    return response.data;
  },
  create: async (consultationData) => {
    const response = await api.post("/consultations/", consultationData);
    return response.data;
  },
  getHistory: async (patient_id) => {
    const response = await api.get(`/consultations/history/${patient_id}/`);
    return response.data;
  },
};

export const prescriptionAPI = {
  prescribeMedicine: async (data) => {
    const response = await api.post("/prescriptions/medicine/", data);
    return response.data;
  },
  prescribeLab: async (data) => {
    const response = await api.post("/prescriptions/lab/", data);
    return response.data;
  },
  getPending: async () => {
    const response = await api.get("/prescriptions/pending/");
    return response.data;
  },
  dispense: async (id) => {
    const response = await api.post(`/prescriptions/${id}/dispense/`);
    return response.data;
  },
};

export const medicineAPI = {
  getAll: async () => {
    const response = await api.get("/medicines/");
    return response.data;
  },
  create: async (medicineData) => {
    const response = await api.post("/medicines/", medicineData);
    return response.data;
  },
  update: async (id, medicineData) => {
    const response = await api.put(`/medicines/${id}/`, medicineData);
    return response.data;
  },
};

export const labAPI = {
  getPending: async () => {
    const response = await api.get("/labtests/pending/");
    return response.data;
  },
  recordResults: async (id, resultsText) => {
    const response = await api.put(`/labtests/results/${id}/`, { results: resultsText });
    return response.data;
  },
};

export default api;
