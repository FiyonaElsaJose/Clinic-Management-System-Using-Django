// Novacare CMS - Centralized API Service Wrapper

const BASE_URL = ''; // Relative path because React build is served on Django single port or proxied

// Fetch helper that appends Token header if present
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('novacare_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Token ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}/api/${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Session expired or invalid token
    localStorage.removeItem('novacare_token');
    localStorage.removeItem('novacare_user');
    window.dispatchEvent(new Event('auth-changed'));
  }

  const data = await response.json().catch(() => ({}));
  
  if (!response.ok) {
    throw new Error(data.error || data.detail || 'API request failed.');
  }

  return data;
}

export const api = {
  // Authentication
  login: async (username, password) => {
    const data = await request('auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem('novacare_token', data.token);
    localStorage.setItem('novacare_user', JSON.stringify(data.user));
    window.dispatchEvent(new Event('auth-changed'));
    return data;
  },

  logout: () => {
    localStorage.removeItem('novacare_token');
    localStorage.removeItem('novacare_user');
    window.dispatchEvent(new Event('auth-changed'));
  },

  getCurrentUser: () => {
    try {
      return JSON.parse(localStorage.getItem('novacare_user'));
    } catch {
      return null;
    }
  },

  // Staff Management (Admin)
  getStaff: () => request('staff/'),
  createStaff: (staffData) => request('staff/', {
    method: 'POST',
    body: JSON.stringify(staffData),
  }),
  updateStaff: (id, staffData) => request(`staff/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(staffData),
  }),
  deactivateDoctor: (id) => request(`doctors/${id}/deactivate/`, {
    method: 'PATCH',
  }),

  // Patient Registry
  getPatients: () => request('patients/'),
  createPatient: (patientData) => request('patients/', {
    method: 'POST',
    body: JSON.stringify(patientData),
  }),

  // Appointments (Receptionist / Doctor / Admin)
  getAppointments: (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    return request(`appointments/${query ? `?${query}` : ''}`);
  },
  createAppointment: (apptData) => request('appointments/', {
    method: 'POST',
    body: JSON.stringify(apptData),
  }),
  updateAppointment: (id, apptData) => request(`appointments/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(apptData),
  }),

  // Billing (Receptionist / Admin)
  getBills: () => request('billing/'),
  updateBill: (id, billingData) => request(`billing/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(billingData),
  }),

  // Consultations (Doctor)
  createConsultation: (consultData) => request('consultations/', {
    method: 'POST',
    body: JSON.stringify(consultData),
  }),
  getConsultationHistory: (patientId) => request(`consultations/history/${patientId}/`),

  // Prescriptions (Doctor / Pharmacist)
  prescribeMedication: (prescriptionData) => request('prescriptions/medicine/', {
    method: 'POST',
    body: JSON.stringify(prescriptionData),
  }),
  orderLabTest: (labData) => request('prescriptions/lab/', {
    method: 'POST',
    body: JSON.stringify(labData),
  }),
  getPendingPrescriptions: () => request('prescriptions/pending/'),
  dispensePrescription: (id) => request(`prescriptions/${id}/dispense/`, {
    method: 'POST',
  }),

  // Medicine Inventory (Pharmacist / Admin)
  getMedicines: () => request('medicines/'),
  createMedicine: (medData) => request('medicines/', {
    method: 'POST',
    body: JSON.stringify(medData),
  }),
  updateMedicine: (id, medData) => request(`medicines/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(medData),
  }),

  // Lab Testing (LabTech)
  getPendingLabTests: () => request('labtests/pending/'),
  recordLabResults: (id, resultsText) => request(`labtests/results/${id}/`, {
    method: 'PUT',
    body: JSON.stringify({ results: resultsText }),
  }),
};
