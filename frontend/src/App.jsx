import React, { useState, useEffect } from 'react';
import { 
  Activity, Users, Calendar, DollarSign, FileText, 
  Pill, FlaskConical, Lock, Plus, Check, AlertTriangle, 
  Trash2, LogOut, Search, Clock, ShieldCheck, Heart, UserPlus, 
  RefreshCw, Send, CheckSquare, MapPin, Phone, Mail, Shield, Award,
  Sun, Moon
} from 'lucide-react';
import { api } from './api';

const CLINICAL_TEST_CATALOG = [
  {
    code: "CBC-001",
    name: "Complete Blood Count (CBC)",
    specimen: "Whole Blood (EDTA)",
    turnaround: "2-4 Hours",
    cost: 45.00,
    ranges: "WBC: 4.5-11.0 K/uL | RBC: 4.50-5.90 M/uL | Hemoglobin: 13.5-17.5 g/dL | Platelets: 150-450 K/uL"
  },
  {
    code: "CMP-002",
    name: "Comprehensive Metabolic Panel (CMP)",
    specimen: "Serum (SST Gold)",
    turnaround: "4 Hours",
    cost: 65.00,
    ranges: "Glucose: 70-99 mg/dL | Calcium: 8.6-10.2 mg/dL | Sodium: 135-145 mEq/L | Potassium: 3.5-5.1 mEq/L"
  },
  {
    code: "LIP-003",
    name: "Lipid Profile Panel",
    specimen: "Serum (SST Gold) - Fasting 12h",
    turnaround: "6 Hours",
    cost: 55.00,
    ranges: "Total Cholesterol: <200 mg/dL | Triglycerides: <150 mg/dL | HDL: >40 mg/dL | LDL: <100 mg/dL"
  },
  {
    code: "TSH-004",
    name: "Thyroid Panel (TSH / Free T4)",
    specimen: "Serum (SST Gold)",
    turnaround: "12 Hours",
    cost: 75.00,
    ranges: "TSH: 0.40-4.50 mIU/L | Free T4: 0.8-1.8 ng/dL"
  },
  {
    code: "URN-005",
    name: "Urinalysis with Microscopic",
    specimen: "Random Urine (Yellow cup)",
    turnaround: "1-2 Hours",
    cost: 35.00,
    ranges: "pH: 5.0-8.0 | Sp. Gravity: 1.005-1.030 | Protein/Glucose: Negative | WBC/RBC: <5 per HPF"
  },
  {
    code: "HBA-006",
    name: "Hemoglobin A1c (HbA1c)",
    specimen: "Whole Blood (Lavender)",
    turnaround: "4 Hours",
    cost: 50.00,
    ranges: "Normal: <5.7% | Prediabetes: 5.7%-6.4% | Diabetes: >=6.5%"
  }
];

export default function App() {
  const [user, setUser] = useState(api.getCurrentUser());
  const [activeTab, setActiveTab] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [theme, setTheme] = useState(localStorage.getItem('novacare-theme') || 'dark');
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  // Global ticking clock ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Synchronize theme with body element
  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('novacare-theme', theme);
  }, [theme]);
  
  // Login form states
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Active dataset states (to hydtrate dashboards)
  const [staffList, setStaffList] = useState([]);
  const [patientList, setPatientList] = useState([]);
  const [appointmentList, setAppointmentList] = useState([]);
  const [billingList, setBillingList] = useState([]);
  const [medicineInventory, setMedicineInventory] = useState([]);
  const [pendingPrescriptions, setPendingPrescriptions] = useState([]);
  const [pendingLabTests, setPendingLabTests] = useState([]);

  // Form inputs states
  // Add Staff Form
  const [newStaff, setNewStaff] = useState({
    username: '', password: '', full_name: '', email: '', role: 'receptionist', specialization: 'General Practice', phone: ''
  });
  // Add Patient Form
  const [newPatient, setNewPatient] = useState({
    full_name: '', email: '', phone: '', date_of_birth: '', gender: 'Male', address: ''
  });
  // Schedule Appointment Form
  const [newAppt, setNewAppt] = useState({
    patient_id: '', doctor_id: '', appointment_date: '', reason: ''
  });
  // Consultation Workbench Form
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [consultNotes, setConsultNotes] = useState('');
  const [prescribedMeds, setPrescribedMeds] = useState([]);
  const [medInput, setMedInput] = useState({ medicine_name: '', dosage: '500mg', frequency: 'Three times daily', duration: '7 Days', instructions: '' });
  const [orderedLabTest, setOrderedLabTest] = useState('');
  const [patientHistory, setPatientHistory] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyPatient, setHistoryPatient] = useState(null);

  // Billing Payments Form
  const [payingBill, setPayingBill] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  // Pharmacist Catalog Medicine Form
  const [newMedicine, setNewMedicine] = useState({ medicine_name: '', stock_level: 50, unit_price: 10.00, low_stock_threshold: 15 });
  const [restockMedicineId, setRestockMedicineId] = useState(null);
  const [restockQty, setRestockQty] = useState(50);

  // Lab Results Form
  const [selectedLabTest, setSelectedLabTest] = useState(null);
  const [labResultsText, setLabResultsText] = useState('');
  const [labSearchTerm, setLabSearchTerm] = useState('');

  // Public Landing Page states
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [publicAppt, setPublicAppt] = useState({ name: '', phone: '', department: 'Cardiology', date: '', message: '' });
  const [publicApptSuccess, setPublicApptSuccess] = useState(false);



  // Global Auth Event Listeners
  useEffect(() => {
    const handleAuth = () => {
      const u = api.getCurrentUser();
      setUser(u);
      if (u) {
        // Set default tabs based on active role
        if (u.role === 'admin') setActiveTab('admin_dashboard');
        else if (u.role === 'receptionist') setActiveTab('reception_dashboard');
        else if (u.role === 'doctor') setActiveTab('doctor_dashboard');
        else if (u.role === 'pharmacist') setActiveTab('pharmacist_dashboard');
        else if (u.role === 'lab_tech') setActiveTab('lab_dashboard');
      } else {
        setActiveTab('');
      }
    };

    window.addEventListener('auth-changed', handleAuth);
    handleAuth();

    return () => window.removeEventListener('auth-changed', handleAuth);
  }, []);

  // Sync / Fetch data when tab shifts
  useEffect(() => {
    if (!user) return;
    fetchWorkspaceData();
  }, [activeTab, user]);

  const fetchWorkspaceData = async () => {
    setError('');
    setLoading(true);
    try {
      if (user.role === 'admin') {
        if (['admin_dashboard', 'admin_dr', 'admin_lab', 'admin_pharma', 'admin_staff'].includes(activeTab)) {
          const res = await api.getStaff();
          setStaffList(res);
          if (activeTab === 'admin_dashboard') {
            try { const pats = await api.getPatients(); setPatientList(pats); } catch(e){}
            try { const appts = await api.getAppointments(); setAppointmentList(appts); } catch(e){}
            try { const bills = await api.getBills(); setBillingList(bills); } catch(e){}
            try { const meds = await api.getMedicines(); setMedicineInventory(meds); } catch(e){}
            try { const labs = await api.getPendingLabTests(); setPendingLabTests(labs); } catch(e){}
          }
        }
      }
      
      if (user.role === 'receptionist') {
        if (activeTab === 'reception_dashboard' || activeTab === 'patients') {
          const res = await api.getPatients();
          setPatientList(res);
        }
        if (activeTab === 'reception_dashboard' || activeTab === 'appointments') {
          const apps = await api.getAppointments();
          setAppointmentList(apps);
          try {
            const docs = await api.getStaff();
            const activeDocs = docs.filter(s => s.profile && s.profile.role === 'doctor' && s.profile.status === 'active');
            setStaffList(activeDocs);
          } catch(e){}
        }
        if (activeTab === 'reception_dashboard' || activeTab === 'billing') {
          const res = await api.getBills();
          setBillingList(res);
        }
      }

      if (user.role === 'doctor') {
        if (activeTab === 'doctor_dashboard' || activeTab === 'workbench') {
          const res = await api.getAppointments({ doctor_id: user.id });
          setAppointmentList(res);
        }
        if (activeTab === 'doctor_dashboard') {
          try { const pats = await api.getPatients(); setPatientList(pats); } catch(e){}
        }
      }

      if (user.role === 'pharmacist') {
        if (activeTab === 'pharmacist_dashboard' || activeTab === 'inventory') {
          const res = await api.getMedicines();
          setMedicineInventory(res);
        }
        if (activeTab === 'pharmacist_dashboard' || activeTab === 'prescriptions') {
          const res = await api.getPendingPrescriptions();
          setPendingPrescriptions(res);
        }
      }

      if (user.role === 'lab_tech') {
        if (activeTab === 'lab_dashboard' || activeTab === 'labtests') {
          const res = await api.getPendingLabTests();
          setPendingLabTests(res);
        }
      }
    } catch (err) {
      setError(err.message || 'Error loading dashboard dataset.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.login(usernameInput, passwordInput);
      setSuccess('Logged in successfully!');
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };


  const handleLogout = () => {
    api.logout();
    setSuccess('Logged out successfully.');
  };

  // Staff Submit
  const handleAddStaffSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    let roleToSubmit = newStaff.role;
    if (activeTab === 'admin_dr') roleToSubmit = 'doctor';
    else if (activeTab === 'admin_lab') roleToSubmit = 'lab_tech';
    else if (activeTab === 'admin_pharma') roleToSubmit = 'pharmacist';
    else if (activeTab === 'admin_staff') {
      if (newStaff.role !== 'admin' && newStaff.role !== 'receptionist') {
        roleToSubmit = 'receptionist';
      }
    }

    try {
      await api.createStaff({
        ...newStaff,
        role: roleToSubmit
      });
      setSuccess('New staff member enrolled successfully!');
      setNewStaff({ username: '', password: '', full_name: '', email: '', role: 'receptionist', specialization: 'General Practice', phone: '' });
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeactivateDoctor = async (docId) => {
    setError('');
    setSuccess('');
    try {
      await api.deactivateDoctor(docId);
      setSuccess('Doctor profile deactivated successfully.');
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Patient Register Submit
  const handleAddPatientSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.createPatient(newPatient);
      setSuccess(`Patient ${newPatient.full_name} enrolled successfully!`);
      setNewPatient({ full_name: '', email: '', phone: '', date_of_birth: '', gender: 'Male', address: '' });
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Schedule Appointment Submit
  const handleScheduleApptSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.createAppointment(newAppt);
      setSuccess('Appointment scheduled & invoice created!');
      setNewAppt({ patient_id: '', doctor_id: '', appointment_date: '', reason: '' });
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Process Bill Payment Submit
  const handleProcessPayment = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.updateBill(payingBill.id, {
        status: 'paid',
        payment_method: paymentMethod
      });
      setSuccess('Invoice settled successfully!');
      setPayingBill(null);
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Doctor Workbench Actions
  const handleOpenConsult = (appt) => {
    setSelectedAppt(appt);
    setSymptoms('');
    setDiagnosis('');
    setConsultNotes('');
    setPrescribedMeds([]);
    setOrderedLabTest('');
  };

  const handleAddPrescribedMed = () => {
    if (!medInput.medicine_name.trim()) return;
    setPrescribedMeds([...prescribedMeds, { ...medInput }]);
    setMedInput({ medicine_name: '', dosage: '500mg', frequency: 'Three times daily', duration: '7 Days', instructions: '' });
  };

  const handleRemovePrescribedMed = (index) => {
    setPrescribedMeds(prescribedMeds.filter((_, i) => i !== index));
  };

  const handleCompleteConsult = async () => {
    if (!symptoms.trim() || !diagnosis.trim()) {
      setError('Symptoms and Diagnosis fields are mandatory to log consultation.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      // 1. Submit consultation
      const consultRes = await api.createConsultation({
        appointment_id: selectedAppt.id,
        symptoms,
        diagnosis,
        notes: consultNotes
      });
      const consultId = consultRes.consultation.id;

      // 2. Submit medications if prescribed
      if (prescribedMeds.length > 0) {
        await api.prescribeMedication({
          consultation_id: consultId,
          medicines: prescribedMeds
        });
      }

      // 3. Submit lab test if ordered
      if (orderedLabTest.trim()) {
        await api.orderLabTest({
          consultation_id: consultId,
          test_name: orderedLabTest
        });
      }

      setSuccess(`Consultation for ${selectedAppt.patient_name} successfully recorded & filed.`);
      setSelectedAppt(null);
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Health Record Lookup Modal
  const handleLoadHealthRecords = async (patientId, patientName) => {
    setLoading(true);
    setHistoryPatient(patientName);
    try {
      const records = await api.getConsultationHistory(patientId);
      setPatientHistory(records);
      setShowHistoryModal(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Pharmacist Catalogue Actions
  const handleAddMedicineSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.createMedicine(newMedicine);
      setSuccess(`Medicine ${newMedicine.medicine_name} cataloged!`);
      setNewMedicine({ medicine_name: '', stock_level: 50, unit_price: 10.00, low_stock_threshold: 15 });
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const target = medicineInventory.find(m => m.id === restockMedicineId);
      if (!target) return;
      
      await api.updateMedicine(restockMedicineId, {
        medicine_name: target.medicine_name,
        stock_level: parseInt(target.stock_level) + parseInt(restockQty),
        unit_price: target.unit_price,
        low_stock_threshold: target.low_stock_threshold,
        status: target.status
      });
      
      setSuccess(`Restocked ${target.medicine_name} successfully.`);
      setRestockMedicineId(null);
      setRestockQty(50);
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDispensePrescription = async (presId) => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await api.dispensePrescription(presId);
      setSuccess(res.message || 'Prescription filled & dispensed safely.');
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Lab Technician Actions
  const handleRecordLabResultsSubmit = async (e) => {
    e.preventDefault();
    if (!labResultsText.trim()) {
      setError('Please provide lab findings to sign report.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.recordLabResults(selectedLabTest.id, labResultsText);
      setSuccess('Lab results uploaded, signed, and invoice updated.');
      setSelectedLabTest(null);
      setLabResultsText('');
      fetchWorkspaceData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle public appointment request form submit
  const handlePublicApptSubmit = (e) => {
    e.preventDefault();
    if (!publicAppt.name.trim() || !publicAppt.phone.trim()) {
      setError('Please fill in your name and contact phone number.');
      return;
    }
    setError('');
    setPublicApptSuccess(true);
    setPublicAppt({ name: '', phone: '', department: 'Cardiology', date: '', message: '' });
    // Keep success alert visible for some time
    setTimeout(() => {
      setPublicApptSuccess(false);
    }, 10000);
  };

  // Define dynamic role colors to trigger glassmorphic shifts based on role variable
  const themeClass = user ? `role-${user.role}` : 'role-loggedout';

  if (!user) {
    return (
      <div className="login-page-wrapper animate-fade">
        <button 
          className="theme-toggle-floating-btn"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="login-split-container">
          {/* Left half: Solid premium branding layout with real generated image */}
          <div className="login-image-section" style={{ backgroundImage: `url('/static/clinic_login_banner.png')` }}>
            <div className="login-image-overlay">
              <div className="login-image-content">
                <div className="login-logo-large">
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
                    <path d="M4 12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M6 14C6 11.2386 8.23858 9 11 9C13.7614 9 16 11.2386 16 14" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M12 7V17M7 12H17" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" />
                  </svg>
                </div>
                <h2>Novacare Health Portal</h2>
                <p>Enterprise Patient Care & Clinic Workspace</p>
                <div className="login-features-list">
                  <div className="feature-item">
                    <span className="bullet">✓</span>
                    <span>Direct Medical EMR Consultation Desk</span>
                  </div>
                  <div className="feature-item">
                    <span className="bullet">✓</span>
                    <span>Secure Laboratory Reference Test Catalog</span>
                  </div>
                  <div className="feature-item">
                    <span className="bullet">✓</span>
                    <span>Comprehensive Pharmacy Inventory & Dispensing Control</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right half: Secure login form card with no glassmorphism */}
          <div className="login-form-section">
            <div className="login-form-card">
              <div className="login-card-brand">
                <div className="brand-logo-icon">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                    <path d="M4 12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M6 14C6 11.2386 8.23858 9 11 9C13.7614 9 16 11.2386 16 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M12 7V17M7 12H17" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
                  </svg>
                </div>
                <div className="brand-title-wrap">
                  <h2>Novacare</h2>
                  <span className="brand-subtitle">Clinic Management System</span>
                </div>
              </div>

              <div className="login-card-body">
                <h3>Staff Secure Sign In</h3>
                <p className="login-card-description">
                  
                </p>

                {error && (
                  <div className="alert-banner error-banner mb-15">
                    <AlertTriangle size={14} />
                    <span>{error}</span>
                  </div>
                )}
                {success && (
                  <div className="alert-banner success-banner mb-15">
                    <Check size={14} />
                    <span>{success}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="login-form-element">
                  <div className="input-group">
                    <label>Employee Username</label>
                    <input 
                      type="text" 
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="e.g. receptionist"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>Security Password</label>
                    <input 
                      type="password" 
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <button type="submit" className="action-btn primary w-full" disabled={loading}>
                    {loading ? <RefreshCw className="animate-spin" size={16} /> : <Lock size={16} />} 
                    <span>Verify Credentials & Enter</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-container ${themeClass}`}>
      {/* Top Navigation Bar */}
      <header className="header-glass">
        <div className="logo-section" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="logo-brand" style={{ background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path d="M4 12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M6 14C6 11.2386 8.23858 9 11 9C13.7614 9 16 11.2386 16 14" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M12 7V17M7 12H17" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>Novacare CMS</h1>
            <p className="subtitle" style={{ fontSize: '11px', margin: 0, opacity: 0.8 }}>Enterprise Health Net</p>
          </div>
        </div>

        {user && (
          <>
            {/* Welcome Back Card */}
            <div className="topbar-welcome-card">
              <div className="user-avatar" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #60a5fa)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                <span>{user.full_name ? user.full_name[0] : 'U'}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-main)' }}>Welcome Back, {user.full_name}</span>
                <span className="badge" style={{ fontSize: '9px', fontWeight: 'bold', width: 'fit-content', background: 'var(--theme-glow)', color: 'var(--theme-color)', padding: '2px 6px', borderRadius: '6px', marginTop: '2px' }}>{user.role.toUpperCase()}</span>
              </div>
            </div>

            {/* Digital Clock Ticker */}
            <div className="topbar-clock-widget">
              <span>{time}</span>
            </div>

            {/* System Health HUD */}
            <div className="system-health-hud">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                <span>System Integrity</span>
                <span style={{ marginLeft: 'auto', color: '#10B981' }}>98% Operational</span>
              </div>
              <div className="system-health-hud-bar">
                <div className="system-health-hud-fill"></div>
              </div>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button 
                className="theme-toggle-header-btn" 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                style={{ width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-light)', background: 'var(--bg-glass-input)', color: 'var(--text-main)', cursor: 'pointer' }}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button 
                className="logout-btn" 
                onClick={handleLogout} 
                title="Log Out Session"
                style={{ width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', cursor: 'pointer' }}
              >
                <LogOut size={18} />
              </button>
            </div>
          </>
        )}
      </header>

      {/* Main Grid Wrapper */}
      <div className="main-content-layout">
        {/* Workspace Sidebar (Hidden if Logged Out) */}
        {user && (
          <aside className="sidebar-glass">
            <div className="sidebar-role-indicator">
              <ShieldCheck size={20} className="indicator-icon" />
              <div>
                <h4>Portal Activated</h4>
                <p>{user.role.toUpperCase()}</p>
              </div>
            </div>

            <nav className="nav-menu">
              {/* Administrator Workspace Links */}
              {user.role === 'admin' && (
                <>
                  <button className={`nav-item ${activeTab === 'admin_dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('admin_dashboard')}>
                    <Activity size={18} /> Analytics Hub
                  </button>
                  <button className={`nav-item ${activeTab === 'admin_dr' ? 'active' : ''}`} onClick={() => setActiveTab('admin_dr')}>
                    <Heart size={18} /> Doctors Desk
                  </button>
                  <button className={`nav-item ${activeTab === 'admin_lab' ? 'active' : ''}`} onClick={() => setActiveTab('admin_lab')}>
                    <FlaskConical size={18} /> Laboratory Desk
                  </button>
                  <button className={`nav-item ${activeTab === 'admin_pharma' ? 'active' : ''}`} onClick={() => setActiveTab('admin_pharma')}>
                    <Pill size={18} /> Pharmacy Desk
                  </button>
                  <button className={`nav-item ${activeTab === 'admin_staff' ? 'active' : ''}`} onClick={() => setActiveTab('admin_staff')}>
                    <Users size={18} /> Support Staff
                  </button>
                </>
              )}

              {/* Receptionist Workspace Links */}
              {user.role === 'receptionist' && (
                <>
                  <button className={`nav-item ${activeTab === 'reception_dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('reception_dashboard')}>
                    <Activity size={18} /> Portal Hub
                  </button>
                  <button className={`nav-item ${activeTab === 'patients' ? 'active' : ''}`} onClick={() => setActiveTab('patients')}>
                    <Users size={18} /> Patient Cards
                  </button>
                  <button className={`nav-item ${activeTab === 'appointments' ? 'active' : ''}`} onClick={() => setActiveTab('appointments')}>
                    <Calendar size={18} /> Appointments Desk
                  </button>
                  <button className={`nav-item ${activeTab === 'billing' ? 'active' : ''}`} onClick={() => setActiveTab('billing')}>
                    <DollarSign size={18} /> Invoices Ledger
                  </button>
                </>
              )}

              {/* Doctor Workspace Links */}
              {user.role === 'doctor' && (
                <>
                  <button className={`nav-item ${activeTab === 'doctor_dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('doctor_dashboard')}>
                    <Activity size={18} /> Workbench Hub
                  </button>
                  <button className={`nav-item ${activeTab === 'workbench' ? 'active' : ''}`} onClick={() => setActiveTab('workbench')}>
                    <Heart size={18} /> Clinical Waiting Desk
                  </button>
                </>
              )}

              {/* Pharmacist Workspace Links */}
              {user.role === 'pharmacist' && (
                <>
                  <button className={`nav-item ${activeTab === 'pharmacist_dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('pharmacist_dashboard')}>
                    <Activity size={18} /> Inventory Hub
                  </button>
                  <button className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>
                    <Pill size={18} /> Dispensary Catalogue
                  </button>
                  <button className={`nav-item ${activeTab === 'prescriptions' ? 'active' : ''}`} onClick={() => setActiveTab('prescriptions')}>
                    <FileText size={18} /> Rx Dispensary Orders
                  </button>
                </>
              )}

              {/* Lab Tech Workspace Links */}
              {user.role === 'lab_tech' && (
                <>
                  <button className={`nav-item ${activeTab === 'lab_dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('lab_dashboard')}>
                    <Activity size={18} /> Lab Hub
                  </button>
                  <button className={`nav-item ${activeTab === 'labtests' ? 'active' : ''}`} onClick={() => setActiveTab('labtests')}>
                    <FlaskConical size={18} /> Diagnostic Orders
                  </button>
                </>
              )}
            </nav>
          </aside>
        )}

        {/* Dashboard Workspace Panels */}
        <main className="workspace-card">
          {/* Display Global Errors & Notifications */}
          {error && (
            <div className="alert-banner error-banner">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="alert-banner success-banner">
              <Check size={18} />
              <span>{success}</span>
            </div>
          )}

          {/* Solid Premium Dynamic Workspace Banner */}
          {user && (
            <div className="workspace-hero-banner" style={{ 
              backgroundImage: theme === 'light' 
                ? `linear-gradient(to right, rgba(255, 255, 255, 0.98) 35%, rgba(255, 255, 255, 0.5) 100%), url(${
                    user.role === 'admin' ? '/static/clinic_workspace_banner.png' :
                    user.role === 'doctor' ? '/static/doctor_workspace_banner.png' :
                    user.role === 'receptionist' ? '/static/reception_workspace_banner.png' :
                    user.role === 'pharmacist' ? '/static/pharmacy_workspace_banner.png' :
                    '/static/lab_workspace_banner.png'
                  })`
                : `linear-gradient(to right, rgba(10, 14, 23, 0.98) 35%, rgba(10, 14, 23, 0.5) 100%), url(${
                    user.role === 'admin' ? '/static/clinic_workspace_banner.png' :
                    user.role === 'doctor' ? '/static/doctor_workspace_banner.png' :
                    user.role === 'receptionist' ? '/static/reception_workspace_banner.png' :
                    user.role === 'pharmacist' ? '/static/pharmacy_workspace_banner.png' :
                    '/static/lab_workspace_banner.png'
                  })`
            }}>
              <div className="banner-content">
                <span className="banner-badge">{user.role.replace('_', ' ').toUpperCase()} WORKSPACE</span>
                <h2>{
                  user.role === 'admin' ? 'Novacare Administration Console' :
                  user.role === 'doctor' ? `Dr. ${user.full_name}'s Workbench` :
                  user.role === 'receptionist' ? 'Reception Desk & Patient Center' :
                  user.role === 'pharmacist' ? 'Dispensary Hub & Medication Registry' :
                  'Diagnostics Pathology Laboratory'
                }</h2>
                <p>{
                  user.role === 'admin' ? 'Enroll clinic staff members, view active doctor directories, and oversee technical and pharmaceutical portal allocations.' :
                  user.role === 'doctor' ? 'Assess waiting patient schedules, file clinical diagnoses, issue electronic prescriptions, and request pathological lab diagnostics.' :
                  user.role === 'receptionist' ? 'Register patient files, schedule clinical consultation bookings, and oversee invoice calculations and payment collections.' :
                  user.role === 'pharmacist' ? 'Fulfill active electronic pharmaceutical prescriptions, manage clinic inventories, and update stock rates.' :
                  'Process diagnostic lab panel requests, record testing metrics, evaluate normal/critical ranges, and publish pathology reports.'
                }</p>
              </div>
            </div>
          )}

          {/* ==============================================================
              ROLE-SPECIFIC ANALYTICS DASHBOARDS
              ============================================================== */}
          {user && (
            <>
              {/* ADMIN DASHBOARD */}
              {user.role === 'admin' && activeTab === 'admin_dashboard' && (
                <div className="workspace-view animate-fade">
                  <div className="stats-cards-grid">
                    <div className="stats-card-glass stats-card-indigo">
                      <div className="stats-card-icon">
                        <Users size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Active Specialists</h3>
                        <div className="value">{staffList.filter(s => s.profile?.role === 'doctor').length}</div>
                        <span className="trend positive">Practitioners Enrolled</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-teal">
                      <div className="stats-card-icon">
                        <Users size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Registered Patients</h3>
                        <div className="value">{patientList.length}</div>
                        <span className="trend positive">Active EMR Cards</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-emerald">
                      <div className="stats-card-icon">
                        <DollarSign size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Total Invoices</h3>
                        <div className="value">{billingList.length}</div>
                        <span className="trend positive">Ledger Entries</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-purple">
                      <div className="stats-card-icon">
                        <DollarSign size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Total Revenue</h3>
                        <div className="value">
                          ${billingList.filter(b => b.status === 'paid').reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0).toFixed(2)}
                        </div>
                        <span className="trend positive">Payments Settled</span>
                      </div>
                    </div>
                  </div>

                  <div className="medisphere-grid-2">
                    <div className="medisphere-chart-card">
                      <h3>Realtime Patient Analytics</h3>
                      <div className="medisphere-bar-graph">
                        <div className="medisphere-bar-item">
                          <span>Scheduled</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, appointmentList.filter(a => a.status === 'scheduled').length * 18)) + 'px',
                            background: 'linear-gradient(to top, #3b82f6, #60a5fa)',
                            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                          }}></div>
                          <span>{appointmentList.filter(a => a.status === 'scheduled').length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>Completed</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, appointmentList.filter(a => a.status === 'completed').length * 18)) + 'px',
                            background: 'linear-gradient(to top, #10b981, #34d399)',
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                          }}></div>
                          <span>{appointmentList.filter(a => a.status === 'completed').length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>Low Stock Drugs</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, medicineInventory.filter(m => m.stock_level <= m.low_stock_threshold).length * 18)) + 'px',
                            background: 'linear-gradient(to top, #ef4444, #f87171)',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                          }}></div>
                          <span>{medicineInventory.filter(m => m.stock_level <= m.low_stock_threshold).length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>Pending Labs</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, pendingLabTests.length * 18)) + 'px',
                            background: 'linear-gradient(to top, #f59e0b, #fbbf24)',
                            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                          }}></div>
                          <span>{pendingLabTests.length}</span>
                        </div>
                      </div>
                    </div>

                    <div className="medisphere-chart-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <h3>Operation Distribution Ratio</h3>
                      <div className="medisphere-pie-chart" style={{
                        background: 'conic-gradient(#3b82f6 0% 30%, #10b981 30% 65%, #f59e0b 65% 85%, #ef4444 85% 100%)'
                      }}></div>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '10px', fontSize: '10.5px', fontWeight: 'bold' }}>
                        <span style={{ color: '#3b82f6' }}>● Schedule</span>
                        <span style={{ color: '#10b981' }}>● Complete</span>
                        <span style={{ color: '#f59e0b' }}>● Low Stock</span>
                        <span style={{ color: '#ef4444' }}>● Labs</span>
                      </div>
                    </div>
                  </div>

                  <div className="table-card-glass" style={{ marginTop: '20px' }}>
                    <h3 style={{ margin: '0 0 15px 0' }}>Enrolled Staff Quick View</h3>
                    <div className="table-responsive">
                      <table>
                        <thead>
                          <tr>
                            <th>Employee Name</th>
                            <th>Role</th>
                            <th>Email</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {staffList.slice(0, 5).map(st => (
                            <tr key={st.id}>
                              <td className="font-weight-600">{st.profile?.full_name}</td>
                              <td><span className={`badge badge-${st.profile?.role}`}>{st.profile?.role.toUpperCase()}</span></td>
                              <td>{st.email}</td>
                              <td><span className={`status-pill ${st.profile?.status === 'active' ? 'online' : 'offline'}`}>{st.profile?.status}</span></td>
                            </tr>
                          ))}
                          {staffList.length === 0 && (
                            <tr>
                              <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-dim)' }}>No staff registered yet. Enroll doctors/staff in sidebar tabs!</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* RECEPTIONIST DASHBOARD */}
              {user.role === 'receptionist' && activeTab === 'reception_dashboard' && (
                <div className="workspace-view animate-fade">
                  <div className="stats-cards-grid">
                    <div className="stats-card-glass stats-card-indigo">
                      <div className="stats-card-icon">
                        <Calendar size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Waiting Appointments</h3>
                        <div className="value">{appointmentList.filter(a => a.status === 'scheduled').length}</div>
                        <span className="trend positive">In Queue Today</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-teal">
                      <div className="stats-card-icon">
                        <Users size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Active Patient Cards</h3>
                        <div className="value">{patientList.length}</div>
                        <span className="trend positive">EMR Registry</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-emerald">
                      <div className="stats-card-icon">
                        <DollarSign size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Outstanding Invoices</h3>
                        <div className="value">{billingList.filter(b => b.status === 'pending').length}</div>
                        <span className="trend warning">Pending Settlement</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-purple">
                      <div className="stats-card-icon">
                        <DollarSign size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Settled Payments</h3>
                        <div className="value">{billingList.filter(b => b.status === 'paid').length}</div>
                        <span className="trend positive">Paid Ledgers</span>
                      </div>
                    </div>
                  </div>

                  <div className="medisphere-grid-2">
                    <div className="medisphere-chart-card">
                      <h3>Realtime Clinic Traffic</h3>
                      <div className="medisphere-bar-graph">
                        <div className="medisphere-bar-item">
                          <span>Total Bookings</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, appointmentList.length * 10)) + 'px',
                            background: 'linear-gradient(to top, #3b82f6, #60a5fa)',
                            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                          }}></div>
                          <span>{appointmentList.length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>Active Waiting</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, appointmentList.filter(a => a.status === 'scheduled').length * 15)) + 'px',
                            background: 'linear-gradient(to top, #fbbf24, #f59e0b)',
                            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                          }}></div>
                          <span>{appointmentList.filter(a => a.status === 'scheduled').length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>Completed Traffic</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, appointmentList.filter(a => a.status === 'completed').length * 15)) + 'px',
                            background: 'linear-gradient(to top, #10b981, #34d399)',
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                          }}></div>
                          <span>{appointmentList.filter(a => a.status === 'completed').length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="form-card-glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 800 }}>Quick Operations Center</h3>
                      <button className="action-btn primary w-full" onClick={() => setActiveTab('patients')}>
                        <Users size={16} /> <span style={{ marginLeft: '4px' }}>Register New Patient</span>
                      </button>
                      <button className="action-btn success w-full" onClick={() => setActiveTab('appointments')}>
                        <Calendar size={16} /> <span style={{ marginLeft: '4px' }}>Schedule Consultation</span>
                      </button>
                      <button className="action-btn secondary w-full" onClick={() => setActiveTab('billing')}>
                        <DollarSign size={16} /> <span style={{ marginLeft: '4px' }}>Review Invoices Ledger</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* DOCTOR DASHBOARD */}
              {user.role === 'doctor' && activeTab === 'doctor_dashboard' && (
                <div className="workspace-view animate-fade">
                  <div className="stats-cards-grid">
                    <div className="stats-card-glass stats-card-indigo">
                      <div className="stats-card-icon">
                        <Calendar size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Waiting Queue</h3>
                        <div className="value">{appointmentList.filter(a => a.status === 'scheduled').length}</div>
                        <span className="trend positive">Today's Patients</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-teal">
                      <div className="stats-card-icon">
                        <Activity size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Completed Consults</h3>
                        <div className="value">{appointmentList.filter(a => a.status === 'completed').length}</div>
                        <span className="trend positive">EMR Charts Filed</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-emerald">
                      <div className="stats-card-icon">
                        <Users size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Assigned EMRs</h3>
                        <div className="value">{new Set(appointmentList.map(a => a.patient)).size}</div>
                        <span className="trend positive">Unique Patient Base</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-purple">
                      <div className="stats-card-icon">
                        <FlaskConical size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>My Referrals</h3>
                        <div className="value">{appointmentList.filter(a => a.status === 'scheduled').length ? 1 : 0}</div>
                        <span className="trend warning">Pathology Panels</span>
                      </div>
                    </div>
                  </div>

                  <div className="medisphere-grid-2">
                    <div className="medisphere-chart-card">
                      <h3>Consultation Analytics</h3>
                      <div className="medisphere-bar-graph">
                        <div className="medisphere-bar-item">
                          <span>Assigned Waitlist</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, appointmentList.filter(a => a.status === 'scheduled').length * 20)) + 'px',
                            background: 'linear-gradient(to top, #6366f1, #818cf8)',
                            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                          }}></div>
                          <span>{appointmentList.filter(a => a.status === 'scheduled').length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>EMR Records Filed</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, appointmentList.filter(a => a.status === 'completed').length * 20)) + 'px',
                            background: 'linear-gradient(to top, #10b981, #34d399)',
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                          }}></div>
                          <span>{appointmentList.filter(a => a.status === 'completed').length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="form-card-glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 800 }}>Clinical Workbench Operations</h3>
                      <button className="action-btn primary w-full" onClick={() => setActiveTab('workbench')}>
                        <Activity size={16} /> <span style={{ marginLeft: '4px' }}>Open Clinical Waiting Room Queue</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* PHARMACIST DASHBOARD */}
              {user.role === 'pharmacist' && activeTab === 'pharmacist_dashboard' && (
                <div className="workspace-view animate-fade">
                  <div className="stats-cards-grid">
                    <div className="stats-card-glass stats-card-indigo">
                      <div className="stats-card-icon">
                        <Pill size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Active Drug Items</h3>
                        <div className="value">{medicineInventory.length}</div>
                        <span className="trend positive">Cataloged</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-teal">
                      <div className="stats-card-icon">
                        <AlertTriangle size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Low Stock Warnings</h3>
                        <div className="value">{medicineInventory.filter(m => m.stock_level <= m.low_stock_threshold).length}</div>
                        <span className="trend warning">Needs Restocking</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-emerald">
                      <div className="stats-card-icon">
                        <FileText size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Prescription Backlogs</h3>
                        <div className="value">{pendingPrescriptions.length}</div>
                        <span className="trend positive">Awaiting Dispense</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-purple">
                      <div className="stats-card-icon">
                        <Check size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Adequate Stock</h3>
                        <div className="value">{medicineInventory.filter(m => m.stock_level > m.low_stock_threshold).length}</div>
                        <span className="trend positive">Secure Thresholds</span>
                      </div>
                    </div>
                  </div>

                  <div className="medisphere-grid-2">
                    <div className="medisphere-chart-card">
                      <h3>Dispensary & Rx Backlogs</h3>
                      <div className="medisphere-bar-graph">
                        <div className="medisphere-bar-item">
                          <span>Low Stock Formulation</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, medicineInventory.filter(m => m.stock_level <= m.low_stock_threshold).length * 20)) + 'px',
                            background: 'linear-gradient(to top, #f87171, #ef4444)',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                          }}></div>
                          <span>{medicineInventory.filter(m => m.stock_level <= m.low_stock_threshold).length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>Active Rx Backlogs</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, pendingPrescriptions.length * 20)) + 'px',
                            background: 'linear-gradient(to top, #fbbf24, #f59e0b)',
                            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                          }}></div>
                          <span>{pendingPrescriptions.length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="form-card-glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 800 }}>Apothecary Dispensary Desk</h3>
                      <button className="action-btn primary w-full" onClick={() => setActiveTab('inventory')}>
                        <Pill size={16} /> <span style={{ marginLeft: '4px' }}>Open Dispensary Catalogue</span>
                      </button>
                      <button className="action-btn success w-full" onClick={() => setActiveTab('prescriptions')}>
                        <FileText size={16} /> <span style={{ marginLeft: '4px' }}>Review Rx Orders Backlog</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* LAB TECH DASHBOARD */}
              {user.role === 'lab_tech' && activeTab === 'lab_dashboard' && (
                <div className="workspace-view animate-fade">
                  <div className="stats-cards-grid">
                    <div className="stats-card-glass stats-card-indigo">
                      <div className="stats-card-icon">
                        <FlaskConical size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Diagnostic Backlogs</h3>
                        <div className="value">{pendingLabTests.length}</div>
                        <span className="trend warning">Outstanding Panels</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-teal">
                      <div className="stats-card-icon">
                        <Search size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Active Reference Catalog</h3>
                        <div className="value">{CLINICAL_TEST_CATALOG.length}</div>
                        <span className="trend positive">Diagnostic Paneling</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-emerald">
                      <div className="stats-card-icon">
                        <FileText size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Unsigned Diagnostic Reports</h3>
                        <div className="value">{pendingLabTests.filter(t => !t.results).length}</div>
                        <span className="trend warning">Needs Evaluation</span>
                      </div>
                    </div>
                    <div className="stats-card-glass stats-card-purple">
                      <div className="stats-card-icon">
                        <Check size={22} />
                      </div>
                      <div className="stats-card-info">
                        <h3>Laboratory Integrity</h3>
                        <div className="value">100%</div>
                        <span className="trend positive">Precision Certified</span>
                      </div>
                    </div>
                  </div>

                  <div className="medisphere-grid-2">
                    <div className="medisphere-chart-card">
                      <h3>Lab Diagnostics Queue</h3>
                      <div className="medisphere-bar-graph">
                        <div className="medisphere-bar-item">
                          <span>Pending Test Orders</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, pendingLabTests.length * 25)) + 'px',
                            background: 'linear-gradient(to top, #fbbf24, #f59e0b)',
                            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                          }}></div>
                          <span>{pendingLabTests.length}</span>
                        </div>
                        <div className="medisphere-bar-item">
                          <span>Catalog Standard Tests</span>
                          <div className="medisphere-bar-column" style={{ 
                            height: Math.min(150, Math.max(15, CLINICAL_TEST_CATALOG.length * 15)) + 'px',
                            background: 'linear-gradient(to top, #10b981, #34d399)',
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                          }}></div>
                          <span>{CLINICAL_TEST_CATALOG.length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="form-card-glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 800 }}>Diagnostic Pathology Laboratory</h3>
                      <button className="action-btn primary w-full" onClick={() => setActiveTab('labtests')}>
                        <FlaskConical size={16} /> <span style={{ marginLeft: '4px' }}>Access Diagnostic Orders Queue</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ==============================================================
              ADMIN WORKSPACES
              ============================================================== */}
          {user && user.role === 'admin' && (
            <>
              {/* Doctors Tab */}
              {activeTab === 'admin_dr' && (
                <div className="workspace-view animate-fade">
                  <div className="view-header">
                    <div>
                      <h2>Doctors Directory Desk</h2>
                      <p>View active clinical practitioners and register new medical professionals.</p>
                    </div>
                  </div>

                  <div className="split-layout">
                    {/* Add Doctor Form */}
                    <div className="form-card-glass">
                      <h3>Enroll Doctor Card</h3>
                      <form onSubmit={handleAddStaffSubmit}>
                        <div className="input-group">
                          <label>Unique Username</label>
                          <input 
                            type="text" 
                            value={newStaff.username}
                            onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                            placeholder="e.g. dr_house"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Account Password</label>
                          <input 
                            type="password" 
                            value={newStaff.password}
                            onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                            placeholder="e.g. securepass123"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Employee Full Name</label>
                          <input 
                            type="text" 
                            value={newStaff.full_name}
                            onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
                            placeholder="e.g. Dr. Gregory House"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Office Email Address</label>
                          <input 
                            type="email" 
                            value={newStaff.email}
                            onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                            placeholder="e.g. house@novacare.com"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Doctor Specialization</label>
                          <input 
                            type="text" 
                            value={newStaff.specialization}
                            onChange={(e) => setNewStaff({ ...newStaff, specialization: e.target.value })}
                            placeholder="e.g. Diagnostic Cardiology"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Office Phone / Ext</label>
                          <input 
                            type="text" 
                            value={newStaff.phone}
                            onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                            placeholder="e.g. 555-0199"
                            required
                          />
                        </div>

                        <button type="submit" className="action-btn primary w-full">
                          <UserPlus size={16} /> <span>Enroll Doctor</span>
                        </button>
                      </form>
                    </div>

                    {/* Doctors List */}
                    <div className="table-card-glass">
                      <h3>Active Clinical Practitioners</h3>
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Full Name (Username)</th>
                              <th>Email</th>
                              <th>Specialization</th>
                              <th>Phone</th>
                              <th>Account Status</th>
                              <th>Operations</th>
                            </tr>
                          </thead>
                          <tbody>
                            {staffList.filter(st => st.profile?.role === 'doctor').map(st => (
                              <tr key={st.id}>
                                <td className="font-weight-600">
                                  {st.profile?.full_name} <span className="text-secondary font-size-12">({st.username})</span>
                                </td>
                                <td>{st.email}</td>
                                <td>{st.doctor_profile?.specialization || 'General Practice'}</td>
                                <td>{st.doctor_profile?.phone || '-'}</td>
                                <td>
                                  <span className={`status-pill ${st.profile?.status === 'active' ? 'online' : 'offline'}`}>
                                    {st.profile?.status}
                                  </span>
                                </td>
                                <td>
                                  {st.profile?.status === 'active' && (
                                    <button 
                                      className="operation-btn-deactivate text-danger font-size-12"
                                      onClick={() => handleDeactivateDoctor(st.id)}
                                      title="Deactivate doctor profile"
                                    >
                                      Deactivate
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Lab Technicians Tab */}
              {activeTab === 'admin_lab' && (
                <div className="workspace-view animate-fade">
                  <div className="view-header">
                    <div>
                      <h2>Laboratory Staff Directory</h2>
                      <p>View registered clinical diagnostic staff and enroll new lab technicians.</p>
                    </div>
                  </div>

                  <div className="split-layout">
                    {/* Add Lab Tech Form */}
                    <div className="form-card-glass">
                      <h3>Enroll Lab Technician Card</h3>
                      <form onSubmit={handleAddStaffSubmit}>
                        <div className="input-group">
                          <label>Unique Username</label>
                          <input 
                            type="text" 
                            value={newStaff.username}
                            onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                            placeholder="e.g. lab_tech1"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Account Password</label>
                          <input 
                            type="password" 
                            value={newStaff.password}
                            onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                            placeholder="e.g. labpass123"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Employee Full Name</label>
                          <input 
                            type="text" 
                            value={newStaff.full_name}
                            onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
                            placeholder="e.g. Dr. Jemma Simmons"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Office Email Address</label>
                          <input 
                            type="email" 
                            value={newStaff.email}
                            onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                            placeholder="e.g. simmons@novacare.com"
                            required
                          />
                        </div>

                        <button type="submit" className="action-btn primary w-full">
                          <UserPlus size={16} /> <span>Enroll Lab Tech</span>
                        </button>
                      </form>
                    </div>

                    {/* Lab Techs List */}
                    <div className="table-card-glass">
                      <h3>Registered Lab Personnel</h3>
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Full Name (Username)</th>
                              <th>Email</th>
                              <th>Account Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {staffList.filter(st => st.profile?.role === 'lab_tech').map(st => (
                              <tr key={st.id}>
                                <td className="font-weight-600">
                                  {st.profile?.full_name} <span className="text-secondary font-size-12">({st.username})</span>
                                </td>
                                <td>{st.email}</td>
                                <td>
                                  <span className={`status-pill ${st.profile?.status === 'active' ? 'online' : 'offline'}`}>
                                    {st.profile?.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Pharmacists Tab */}
              {activeTab === 'admin_pharma' && (
                <div className="workspace-view animate-fade">
                  <div className="view-header">
                    <div>
                      <h2>Apothecary & Pharmacy Desk</h2>
                      <p>View registered pharmacists and enroll new pharmacy staff.</p>
                    </div>
                  </div>

                  <div className="split-layout">
                    {/* Add Pharmacist Form */}
                    <div className="form-card-glass">
                      <h3>Enroll Pharmacist Card</h3>
                      <form onSubmit={handleAddStaffSubmit}>
                        <div className="input-group">
                          <label>Unique Username</label>
                          <input 
                            type="text" 
                            value={newStaff.username}
                            onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                            placeholder="e.g. pharmacist1"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Account Password</label>
                          <input 
                            type="password" 
                            value={newStaff.password}
                            onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                            placeholder="e.g. pharmpass123"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Employee Full Name</label>
                          <input 
                            type="text" 
                            value={newStaff.full_name}
                            onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
                            placeholder="e.g. Dr. Raymond Sanger"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Office Email Address</label>
                          <input 
                            type="email" 
                            value={newStaff.email}
                            onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                            placeholder="e.g. sanger@novacare.com"
                            required
                          />
                        </div>

                        <button type="submit" className="action-btn primary w-full">
                          <UserPlus size={16} /> <span>Enroll Pharmacist</span>
                        </button>
                      </form>
                    </div>

                    {/* Pharmacists List */}
                    <div className="table-card-glass">
                      <h3>Active Pharmacy Specialists</h3>
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Full Name (Username)</th>
                              <th>Email</th>
                              <th>Account Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {staffList.filter(st => st.profile?.role === 'pharmacist').map(st => (
                              <tr key={st.id}>
                                <td className="font-weight-600">
                                  {st.profile?.full_name} <span className="text-secondary font-size-12">({st.username})</span>
                                </td>
                                <td>{st.email}</td>
                                <td>
                                  <span className={`status-pill ${st.profile?.status === 'active' ? 'online' : 'offline'}`}>
                                    {st.profile?.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Support Staff Tab */}
              {activeTab === 'admin_staff' && (
                <div className="workspace-view animate-fade">
                  <div className="view-header">
                    <div>
                      <h2>Support & Desk Staff Directory</h2>
                      <p>View and manage administrators, receptionists, and general office desks.</p>
                    </div>
                  </div>

                  <div className="split-layout">
                    {/* Add Staff Form */}
                    <div className="form-card-glass">
                      <h3>Enroll Support Staff</h3>
                      <form onSubmit={handleAddStaffSubmit}>
                        <div className="input-group">
                          <label>Unique Username</label>
                          <input 
                            type="text" 
                            value={newStaff.username}
                            onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                            placeholder="e.g. receptionist2"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Account Password</label>
                          <input 
                            type="password" 
                            value={newStaff.password}
                            onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                            placeholder="e.g. receppass123"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Employee Full Name</label>
                          <input 
                            type="text" 
                            value={newStaff.full_name}
                            onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
                            placeholder="e.g. Clara Oswald"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Office Email Address</label>
                          <input 
                            type="email" 
                            value={newStaff.email}
                            onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                            placeholder="e.g. clara@novacare.com"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>System Support Role</label>
                          <select 
                            value={newStaff.role}
                            onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                          >
                            <option value="receptionist">Receptionist</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </div>

                        <button type="submit" className="action-btn primary w-full">
                          <UserPlus size={16} /> <span>Enroll Support Staff</span>
                        </button>
                      </form>
                    </div>

                    {/* Support Staff List */}
                    <div className="table-card-glass">
                      <h3>Active Desk Personnel</h3>
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Full Name (Username)</th>
                              <th>Email</th>
                              <th>System Role</th>
                              <th>Account Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {staffList.filter(st => st.profile?.role === 'admin' || st.profile?.role === 'receptionist').map(st => (
                              <tr key={st.id}>
                                <td className="font-weight-600">
                                  {st.profile?.full_name} <span className="text-secondary font-size-12">({st.username})</span>
                                </td>
                                <td>{st.email}</td>
                                <td>
                                  <span className={`badge badge-${st.profile?.role}`}>
                                    {st.profile?.role.toUpperCase()}
                                  </span>
                                </td>
                                <td>
                                  <span className={`status-pill ${st.profile?.status === 'active' ? 'online' : 'offline'}`}>
                                    {st.profile?.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ==============================================================
              RECEPTIONIST WORKSPACES
              ============================================================== */}
          {user && user.role === 'receptionist' && (
            <>
              {/* Patient Cards Management */}
              {activeTab === 'patients' && (
                <div className="workspace-view">
                  <div className="view-header">
                    <div>
                      <h2>Patient Registry Index</h2>
                      <p>Register new patients and review stored health insurance / demographic files.</p>
                    </div>
                  </div>

                  <div className="split-layout">
                    {/* Register Patient Form */}
                    <div className="form-card-glass">
                      <h3>Enroll Patient Card</h3>
                      <form onSubmit={handleAddPatientSubmit}>
                        <div className="input-group">
                          <label>Patient Full Name</label>
                          <input 
                            type="text" 
                            value={newPatient.full_name}
                            onChange={(e) => setNewPatient({ ...newPatient, full_name: e.target.value })}
                            placeholder="John Doe"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Email Address</label>
                          <input 
                            type="email" 
                            value={newPatient.email}
                            onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                            placeholder="john.doe@example.com"
                          />
                        </div>

                        <div className="input-group">
                          <label>Primary Phone</label>
                          <input 
                            type="text" 
                            value={newPatient.phone}
                            onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                            placeholder="555-0101"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Date of Birth</label>
                          <input 
                            type="date" 
                            value={newPatient.date_of_birth}
                            onChange={(e) => setNewPatient({ ...newPatient, date_of_birth: e.target.value })}
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Gender</label>
                          <select 
                            value={newPatient.gender}
                            onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div className="input-group">
                          <label>Home Address</label>
                          <textarea 
                            value={newPatient.address}
                            onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                            placeholder="123 Street St, Boston MA"
                          />
                        </div>

                        <button type="submit" className="action-btn primary">
                          <UserPlus size={16} /> <span>Create Patient Card</span>
                        </button>
                      </form>
                    </div>

                    {/* Patient Cards List */}
                    <div className="table-card-glass">
                      <h3>Active Patient Registry</h3>
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Full Name</th>
                              <th>DOB (Age)</th>
                              <th>Gender</th>
                              <th>Phone</th>
                              <th>Email</th>
                              <th>Medical Records</th>
                            </tr>
                          </thead>
                          <tbody>
                            {patientList.map(pat => {
                              const age = new Date().getFullYear() - new Date(pat.date_of_birth).getFullYear();
                              return (
                                <tr key={pat.id}>
                                  <td className="font-weight-600">{pat.full_name}</td>
                                  <td>{pat.date_of_birth} <span className="text-secondary font-size-12">({age} yrs)</span></td>
                                  <td>{pat.gender}</td>
                                  <td>{pat.phone}</td>
                                  <td>{pat.email || '-'}</td>
                                  <td>
                                    <button 
                                      className="operation-btn-view text-accent"
                                      onClick={() => handleLoadHealthRecords(pat.id, pat.full_name)}
                                    >
                                      Load Chart
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Appointments Desk */}
              {activeTab === 'appointments' && (
                <div className="workspace-view">
                  <div className="view-header">
                    <div>
                      <h2>Appointments & Scheduling Desk</h2>
                      <p>Schedule patient consultations, assign doctors, and issue automated billings.</p>
                    </div>
                  </div>

                  <div className="split-layout">
                    {/* Booking Form */}
                    <div className="form-card-glass">
                      <h3>Schedule Consultation</h3>
                      <form onSubmit={handleScheduleApptSubmit}>
                        <div className="input-group">
                          <label>Select Patient Card</label>
                          <select 
                            value={newAppt.patient_id}
                            onChange={(e) => setNewAppt({ ...newAppt, patient_id: e.target.value })}
                            required
                          >
                            <option value="">-- Choose Patient --</option>
                            {patientList.map(pat => (
                              <option key={pat.id} value={pat.id}>{pat.full_name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="input-group">
                          <label>Assign Active Doctor</label>
                          <select 
                            value={newAppt.doctor_id}
                            onChange={(e) => setNewAppt({ ...newAppt, doctor_id: e.target.value })}
                            required
                          >
                            <option value="">-- Choose Doctor --</option>
                            {staffList.map(doc => (
                              <option key={doc.id} value={doc.id}>{doc.profile?.full_name} ({doc.doctor_profile?.specialization})</option>
                            ))}
                          </select>
                        </div>

                        <div className="input-group">
                          <label>Appointment Schedule Date/Time</label>
                          <input 
                            type="datetime-local" 
                            value={newAppt.appointment_date}
                            onChange={(e) => setNewAppt({ ...newAppt, appointment_date: e.target.value })}
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Primary Clinical Complaint</label>
                          <textarea 
                            value={newAppt.reason}
                            onChange={(e) => setNewAppt({ ...newAppt, reason: e.target.value })}
                            placeholder="e.g. Chest congestion, severe headaches..."
                            required
                          />
                        </div>

                        <div className="billing-notice-box font-size-12">
                          <ShieldCheck size={12} className="text-accent" />
                          <span>Scheduling will automatically dispatch a pending consultation invoice of <strong>$150.00</strong> to the billing desk.</span>
                        </div>

                        <button type="submit" className="action-btn primary">
                          <Calendar size={16} /> <span>Confirm Booking</span>
                        </button>
                      </form>
                    </div>

                    {/* Booking Ledger */}
                    <div className="table-card-glass">
                      <h3>Scheduled Consultations Queue</h3>
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Appt ID</th>
                              <th>Patient Name</th>
                              <th>Assigned Doctor</th>
                              <th>Schedule Date</th>
                              <th>Clinical Complaint</th>
                              <th>Workflow Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {appointmentList.map(ap => (
                              <tr key={ap.id}>
                                <td className="font-weight-700">#{ap.id}</td>
                                <td className="font-weight-600">{ap.patient_name}</td>
                                <td>Dr. {ap.doctor_username}</td>
                                <td>{new Date(ap.appointment_date).toLocaleString()}</td>
                                <td>{ap.reason}</td>
                                <td>
                                  <span className={`badge status-${ap.status}`}>
                                    {ap.status.toUpperCase()}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ==============================================================
              BILLING SECTION (RECEPTIONIST & ADMIN SHARED)
              ============================================================== */}
          {user && (user.role === 'receptionist' || user.role === 'admin') && activeTab === 'billing' && (
            <div className="workspace-view">
              <div className="view-header">
                <div>
                  <h2>Central Billing Ledger</h2>
                  <p>Process pending patient invoices, record payment methods, and monitor drug/diagnostic fee updates.</p>
                </div>
              </div>

              {payingBill && (
                <div className="modal-glass-container animate-fade">
                  <div className="billing-payment-card">
                    <h3>Process Payment - Invoice #{payingBill.id}</h3>
                    <p className="summary-info">Settling total invoice balance of <strong>${payingBill.total_amount}</strong> for patient <strong>{payingBill.patient_name}</strong>.</p>
                    
                    <form onSubmit={handleProcessPayment}>
                      <div className="input-group">
                        <label>Settle Payment Method</label>
                        <select 
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                          <option value="Cash">Cash Currency</option>
                          <option value="Credit Card">Credit/Debit Card</option>
                          <option value="Health Insurance">Health Insurance Plan</option>
                          <option value="Bank Transfer">Direct Wire Transfer</option>
                        </select>
                      </div>

                      <div className="payment-options">
                        <button type="submit" className="action-btn success">
                          <CheckSquare size={16} /> <span>Record Payment Settled</span>
                        </button>
                        <button type="button" className="action-btn secondary" onClick={() => setPayingBill(null)}>
                          <span>Dismiss</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="table-card-glass width-100">
                <h3>Hospital Bills and Ledger</h3>
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Invoice ID</th>
                        <th>Appt ID</th>
                        <th>Patient Card</th>
                        <th>Invoice Date</th>
                        <th>Outstanding Amount</th>
                        <th>Billing Status</th>
                        <th>Settled Via</th>
                        <th>Accounting Options</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billingList.map(bl => (
                        <tr key={bl.id}>
                          <td className="font-weight-700">INV-{bl.id}</td>
                          <td>Appt #{bl.appointment}</td>
                          <td className="font-weight-600">{bl.patient_name}</td>
                          <td>{bl.invoice_date}</td>
                          <td className="font-weight-700 text-accent">${bl.total_amount}</td>
                          <td>
                            <span className={`status-pill ${bl.status === 'paid' ? 'online' : 'offline'}`}>
                              {bl.status === 'paid' ? 'SETTLED' : 'PENDING'}
                            </span>
                          </td>
                          <td>{bl.payment_method || '-'}</td>
                          <td>
                            {bl.status === 'pending' ? (
                              <button 
                                className="action-btn-pay success font-size-12"
                                onClick={() => setPayingBill(bl)}
                              >
                                Settle Bill
                              </button>
                            ) : (
                              <span className="text-secondary font-size-12 font-weight-500">Paid Receipt</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              DOCTOR WORKSPACE (CLINICAL waiting desk)
              ============================================================== */}
          {user && user.role === 'doctor' && (
            <div className="workspace-view">
              <div className="view-header">
                <div>
                  <h2>Clinical Waiting Room Queue</h2>
                  <p>Attend pending scheduled consultations, record symptoms, prescribe therapies, and order laboratory diagnostics.</p>
                </div>
              </div>

              {/* Glowing Cliniva Metrics Stats Cards Grid */}
              <div className="stats-cards-grid">
                <div className="stats-card-glass stats-card-indigo">
                  <div className="stats-card-icon">
                    <Calendar size={24} />
                  </div>
                  <div className="stats-card-info">
                    <h3>Today's Bookings</h3>
                    <div className="value">{appointmentList.filter(a => a.status === 'scheduled').length}</div>
                    <span className="trend positive">Active waiting queue</span>
                  </div>
                </div>

                <div className="stats-card-glass stats-card-teal">
                  <div className="stats-card-icon">
                    <Users size={24} />
                  </div>
                  <div className="stats-card-info">
                    <h3>Assigned Patients</h3>
                    <div className="value">{new Set(appointmentList.map(a => a.patient)).size}</div>
                    <span className="trend positive">Unique directory</span>
                  </div>
                </div>

                <div className="stats-card-glass stats-card-emerald">
                  <div className="stats-card-icon">
                    <Activity size={24} />
                  </div>
                  <div className="stats-card-info">
                    <h3>EMR Records Logged</h3>
                    <div className="value">{appointmentList.filter(a => a.status === 'completed').length}</div>
                    <span className="trend positive">Digitally signed</span>
                  </div>
                </div>

                <div className="stats-card-glass stats-card-purple">
                  <div className="stats-card-icon">
                    <FlaskConical size={24} />
                  </div>
                  <div className="stats-card-info">
                    <h3>Pending Diagnostics</h3>
                    <div className="value">{appointmentList.filter(a => a.status === 'scheduled').length ? 1 : 0}</div>
                    <span className="trend warning">Lab panels ordered</span>
                  </div>
                </div>
              </div>

              <div className="split-layout">
                {/* Doctor's Consultation Queue - Remodeled into Detailed Clinical Interactive Panels */}
                <div className="queue-list-container flex-2">
                  <h3>Clinical Active Consultations List</h3>
                  <div className="clinical-panels-grid">
                    {appointmentList.map(ap => (
                      <div key={ap.id} className={`clinical-ticket-card-glass ${selectedAppt?.id === ap.id ? 'active-ticket' : ''}`}>
                        <div className="ticket-header">
                          <div className="patient-meta">
                            <span className="patient-id-badge">#{ap.id}</span>
                            <h4 className="patient-name-title">{ap.patient_name}</h4>
                          </div>
                          <span className={`badge status-${ap.status}`}>
                            {ap.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="ticket-body">
                          <p className="ticket-reason"><strong>Reason for Visit:</strong> {ap.reason}</p>
                          <div className="ticket-footer font-size-11 text-secondary">
                            <Clock size={11} /> <span>{new Date(ap.appointment_date).toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="ticket-actions">
                          {ap.status === 'scheduled' ? (
                            <button 
                              className="action-btn success w-full justify-center font-size-12"
                              onClick={() => handleOpenConsult(ap)}
                            >
                              <Activity size={14} /> <span style={{ marginLeft: '4px' }}>Begin Consult</span>
                            </button>
                          ) : (
                            <button 
                              className="action-btn secondary w-full justify-center font-size-12"
                              onClick={() => handleLoadHealthRecords(ap.patient, ap.patient_name)}
                            >
                              <span>Review Chart History</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    {appointmentList.length === 0 && (
                      <div className="no-tickets-fallback text-center py-40">
                        <Heart className="text-secondary animate-pulse mb-10" size={32} />
                        <p className="text-secondary">No patients scheduled in the waiting queue.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Consultation Worksheet Card */}
                {selectedAppt && (
                  <div className="form-card-glass flex-3 consultation-workbench animate-fade">
                    <div className="consult-workbench-header">
                      <h3>Active Consultation Worksheet</h3>
                      <span className="badge badge-doctor">Patient: {selectedAppt.patient_name}</span>
                    </div>

                    <div className="quick-info-row font-size-12">
                      <Clock size={12} />
                      <span>Appt scheduled: {new Date(selectedAppt.appointment_date).toLocaleString()}</span>
                      <span className="separator">|</span>
                      <span>Complaint: <em>{selectedAppt.reason}</em></span>
                    </div>

                    <div className="tab-worksheet">
                      <div className="input-group">
                        <label>Clinical Objective Symptoms</label>
                        <textarea 
                          value={symptoms}
                          onChange={(e) => setSymptoms(e.target.value)}
                          placeholder="Record patient complaints, vital indicators, temperature, heart rate, blood pressure, etc."
                          required
                        />
                      </div>

                      <div className="input-group">
                        <label>Systematic Medical Diagnosis</label>
                        <textarea 
                          value={diagnosis}
                          onChange={(e) => setDiagnosis(e.target.value)}
                          placeholder="Determine final clinical diagnosis or clinical assessments."
                          required
                        />
                      </div>

                      <div className="input-group">
                        <label>General Consult Progress Notes</label>
                        <textarea 
                          value={consultNotes}
                          onChange={(e) => setConsultNotes(e.target.value)}
                          placeholder="Additional physician advice, followup plans, dietary adjustments, etc."
                        />
                      </div>

                      {/* Electronic Prescription Pad */}
                      <div className="sub-module-glass">
                        <h4>Electronic Rx Prescription Pad</h4>
                        <div className="prescription-med-form">
                          <input 
                            type="text" 
                            placeholder="Drug Name (e.g. Paracetamol 500mg)"
                            value={medInput.medicine_name}
                            onChange={(e) => setMedInput({ ...medInput, medicine_name: e.target.value })}
                          />
                          <input 
                            type="text" 
                            placeholder="Dosage (e.g. 500mg)"
                            value={medInput.dosage}
                            onChange={(e) => setMedInput({ ...medInput, dosage: e.target.value })}
                          />
                          <input 
                            type="text" 
                            placeholder="Freq (e.g. Three times daily)"
                            value={medInput.frequency}
                            onChange={(e) => setMedInput({ ...medInput, frequency: e.target.value })}
                          />
                          <input 
                            type="text" 
                            placeholder="Dur (e.g. 7 Days)"
                            value={medInput.duration}
                            onChange={(e) => setMedInput({ ...medInput, duration: e.target.value })}
                          />
                          <textarea 
                            placeholder="Instructions (e.g. Take after meals)"
                            value={medInput.instructions}
                            onChange={(e) => setMedInput({ ...medInput, instructions: e.target.value })}
                          />
                          <button 
                            type="button" 
                            className="action-btn secondary font-size-12"
                            onClick={handleAddPrescribedMed}
                          >
                            <Plus size={14} /> Add Medicine
                          </button>
                        </div>

                        {prescribedMeds.length > 0 && (
                          <div className="prescribed-list">
                            <h5>Prescribed Regimen:</h5>
                            <ul>
                              {prescribedMeds.map((pm, idx) => (
                                <li key={idx} className="med-list-item font-size-12">
                                  <span><strong>{pm.medicine_name}</strong> - {pm.dosage}, {pm.frequency} for {pm.duration} ({pm.instructions})</span>
                                  <button type="button" onClick={() => handleRemovePrescribedMed(idx)} className="text-danger">
                                    <Trash2 size={12} />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Diagnostic Lab Ordering Panel */}
                      <div className="sub-module-glass">
                        <h4>Diagnostic Laboratory Testing Order</h4>
                        <div className="input-group">
                          <label>Diagnostic Test Name</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Lipid Profile & Serum Electrolytes"
                            value={orderedLabTest}
                            onChange={(e) => setOrderedLabTest(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="consult-actions">
                        <button type="button" className="action-btn success" onClick={handleCompleteConsult}>
                          <CheckSquare size={16} /> <span>Sign & Log Consultation</span>
                        </button>
                        <button type="button" className="action-btn secondary animate-pulse" onClick={() => handleLoadHealthRecords(selectedAppt.patient, selectedAppt.patient_name)}>
                          <span>Access EMR Chart History</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==============================================================
              PHARMACIST WORKSPACE
              ============================================================== */}
          {user && user.role === 'pharmacist' && (
            <>
              {/* Medicine Catalogue / Inventory */}
              {activeTab === 'inventory' && (
                <div className="workspace-view">
                  <div className="view-header">
                    <div>
                      <h2>Dispensary Medicine Inventory</h2>
                      <p>Manage drugstore records, restock quantities, modify prices, and monitor thresholds.</p>
                    </div>
                  </div>

                  <div className="split-layout">
                    {/* Add Drug Form */}
                    <div className="form-card-glass">
                      <h3>Catalog New Drug</h3>
                      <form onSubmit={handleAddMedicineSubmit}>
                        <div className="input-group">
                          <label>Medicine / Formulation Name</label>
                          <input 
                            type="text" 
                            value={newMedicine.medicine_name}
                            onChange={(e) => setNewMedicine({ ...newMedicine, medicine_name: e.target.value })}
                            placeholder="e.g. Paracetamol 500mg"
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Initial Stock Qty</label>
                          <input 
                            type="number" 
                            value={newMedicine.stock_level}
                            onChange={(e) => setNewMedicine({ ...newMedicine, stock_level: parseInt(e.target.value) })}
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Retail Unit Price ($)</label>
                          <input 
                            type="number" 
                            step="0.01"
                            value={newMedicine.unit_price}
                            onChange={(e) => setNewMedicine({ ...newMedicine, unit_price: parseFloat(e.target.value) })}
                            required
                          />
                        </div>

                        <div className="input-group">
                          <label>Low Stock Warning Threshold</label>
                          <input 
                            type="number" 
                            value={newMedicine.low_stock_threshold}
                            onChange={(e) => setNewMedicine({ ...newMedicine, low_stock_threshold: parseInt(e.target.value) })}
                            required
                          />
                        </div>

                        <button type="submit" className="action-btn primary">
                          <Plus size={16} /> <span>Register Medicine</span>
                        </button>
                      </form>

                      {restockMedicineId && (
                        <div className="restock-popover animate-fade">
                          <h4>Restock Quantity</h4>
                          <form onSubmit={handleRestockSubmit}>
                            <input 
                              type="number" 
                              value={restockQty}
                              onChange={(e) => setRestockQty(e.target.value)}
                              required
                            />
                            <button type="submit" className="action-btn success font-size-12">Apply Restock</button>
                            <button type="button" className="action-btn secondary font-size-12" onClick={() => setRestockMedicineId(null)}>Cancel</button>
                          </form>
                        </div>
                      )}
                    </div>

                    {/* Stock Catalogue */}
                    <div className="table-card-glass">
                      <h3>Active Drug Catalogue</h3>
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Medicine formulation</th>
                              <th>Price per unit</th>
                              <th>Current Stock</th>
                              <th>Stock Limit Limit</th>
                              <th>Status</th>
                              <th>Catalogue Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {medicineInventory.map(med => {
                              const isLow = med.stock_level <= med.low_stock_threshold;
                              return (
                                <tr key={med.id}>
                                  <td className="font-weight-600">{med.medicine_name}</td>
                                  <td className="font-weight-700 text-accent">${med.unit_price}</td>
                                  <td className={`font-weight-700 ${isLow ? 'text-danger font-size-16' : ''}`}>
                                    {med.stock_level}
                                  </td>
                                  <td>{med.low_stock_threshold}</td>
                                  <td>
                                    {isLow ? (
                                      <span className="badge badge-admin warning-glow font-size-10">
                                        <AlertTriangle size={10} /> LOW STOCK
                                      </span>
                                    ) : (
                                      <span className="badge badge-pharmacist font-size-10">ADEQUATE</span>
                                    )}
                                  </td>
                                  <td>
                                    <button 
                                      className="action-btn-pay success font-size-12"
                                      onClick={() => setRestockMedicineId(med.id)}
                                    >
                                      Restock Qty
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Pending prescriptions */}
              {activeTab === 'prescriptions' && (
                <div className="workspace-view">
                  <div className="view-header">
                    <div>
                      <h2>Pending Rx Prescription Requests</h2>
                      <p>Review outstanding electronic prescriptions, dispense medicines, and update invoices dynamically.</p>
                    </div>
                  </div>

                  <div className="table-card-glass width-100">
                    <h3>Dispensary Pending Orders</h3>
                    <div className="table-responsive">
                      <table>
                        <thead>
                          <tr>
                            <th>Rx ID</th>
                            <th>Patient Name</th>
                            <th>Prescribing Physician</th>
                            <th>Order Date</th>
                            <th>Prescribed Therapeutics</th>
                            <th>Therapeutics Dispense Desk</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pendingPrescriptions.map(pr => (
                            <tr key={pr.id}>
                              <td className="font-weight-700">#RX-{pr.id}</td>
                              <td className="font-weight-600">{pr.patient_name}</td>
                              <td>Dr. {pr.doctor_username}</td>
                              <td>{new Date(pr.created_at).toLocaleString()}</td>
                              <td>
                                <ul className="rx-items-list font-size-12">
                                  {pr.medicines?.map(m => (
                                    <li key={m.id}>
                                      <strong>{m.medicine_name}</strong>: {m.dosage}, {m.frequency} for {m.duration} <br />
                                      <span className="text-secondary font-style-italic">{m.instructions}</span>
                                    </li>
                                  ))}
                                </ul>
                              </td>
                              <td>
                                <button 
                                  className="action-btn primary font-size-12"
                                  onClick={() => handleDispensePrescription(pr.id)}
                                  disabled={loading}
                                >
                                  {loading ? <RefreshCw className="animate-spin" size={12} /> : <Check size={12} />} 
                                  <span>Fill & Dispense Regimen</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                          {pendingPrescriptions.length === 0 && (
                            <tr>
                              <td colSpan="6" className="text-center text-secondary py-20 font-weight-500">
                                Excellent! All electronic pending prescriptions have been dispensed.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ==============================================================
              LAB TECHNICIAN WORKSPACE
              ============================================================== */}
          {user && user.role === 'lab_tech' && (
            <div className="workspace-view">
              <div className="view-header">
                <div>
                  <h2>Outstanding Laboratory Panel Orders</h2>
                  <p>Process pending lab diagnostics, upload verified blood/lipid findings, and compile invoices.</p>
                </div>
              </div>

              <div className="split-layout">
                {/* Lab Orders Pending - Remodeled into Detailed Diagnostic Cards */}
                <div className="lab-queue-section flex-3">
                  <h3>Laboratory Panel Backlogs</h3>
                  <div className="clinical-panels-grid">
                    {pendingLabTests.map(lt => (
                      <div key={lt.id} className={`clinical-ticket-card-glass ${selectedLabTest?.id === lt.id ? 'active-ticket' : ''}`} style={{ borderLeft: '4px solid var(--theme-color)' }}>
                        <div className="ticket-header">
                          <div className="patient-meta">
                            <span className="patient-id-badge">#LAB-{lt.id}</span>
                            <h4 className="patient-name-title">{lt.patient_name}</h4>
                          </div>
                          <span className="badge badge-admin warning-glow font-size-10" style={{ letterSpacing: '0.5px' }}>PENDING ANALYSIS</span>
                        </div>
                        <div className="ticket-body">
                          <div className="mb-10 font-size-13">
                            <strong>Diagnostic Test:</strong> <span className="text-accent font-weight-700">{lt.test_name}</span>
                          </div>
                          <div className="font-size-12 text-secondary">
                            <span>Requesting Doctor: <strong>Dr. {lt.doctor_username}</strong></span>
                          </div>
                          <div className="ticket-footer font-size-11 text-secondary mt-10">
                            <Clock size={11} /> <span>Ordered {new Date(lt.created_at || new Date()).toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="ticket-actions">
                          <button 
                            className="action-btn primary w-full justify-center font-size-12"
                            onClick={() => {
                              setSelectedLabTest(lt);
                              setLabResultsText('');
                            }}
                          >
                            <FlaskConical size={14} /> <span style={{ marginLeft: '4px' }}>Enter Analysis Findings</span>
                          </button>
                        </div>
                      </div>
                    ))}
                    {pendingLabTests.length === 0 && (
                      <div className="no-tickets-fallback text-center py-40">
                        <Check size={32} className="text-accent mb-10" />
                        <p className="text-secondary font-weight-500">Excellent! All diagnostic panels have been completed.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel: Lab results editor and Catalog lookup */}
                <div className="flex-2" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {selectedLabTest && (
                    <div className="form-card-glass animate-fade">
                      <h3>Record Laboratory Report</h3>
                      <p className="summary-info">Logging verified clinical diagnostics for patient: <strong>{selectedLabTest.patient_name}</strong>.</p>
                      <p className="summary-info font-size-12">Ordered Diagnostic: <strong className="text-accent">{selectedLabTest.test_name}</strong></p>

                      <form onSubmit={handleRecordLabResultsSubmit}>
                        <div className="input-group">
                          <label>Verified Laboratory Findings & Analysis</label>
                          <textarea 
                            value={labResultsText}
                            onChange={(e) => setLabResultsText(e.target.value)}
                            placeholder="e.g. Total Cholesterol: 240 mg/dL (High), LDL: 160 mg/dL, HDL: 45 mg/dL. Electrolytes within normal reference bounds."
                            rows="6"
                            required
                          />
                        </div>

                        <div className="billing-notice-box font-size-12 mb-15">
                          <ShieldCheck size={12} className="text-accent" />
                          <span>Signing this report will finalize the diagnostic panel and append a flat fee of <strong>$75.00</strong> to the patient invoice.</span>
                        </div>

                        <div className="payment-options">
                          <button type="submit" className="action-btn success">
                            <Check size={16} /> <span>Sign & Release Diagnostics</span>
                          </button>
                          <button type="button" className="action-btn secondary" onClick={() => setSelectedLabTest(null)}>
                            <span>Dismiss</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Searchable Interactive Reference Test Catalog */}
                  <div className="form-card-glass test-catalog-panel">
                    <div className="catalog-header">
                      <h3>Clinical Reference Test Catalog</h3>
                      <p className="subtitle" style={{ marginTop: '2px' }}>Official laboratory range & specimen index</p>
                    </div>

                    <div className="search-bar-container mb-15">
                      <div className="search-input-wrapper">
                        <Search size={14} className="search-icon" />
                        <input 
                          type="text" 
                          placeholder="Search tests, codes, or specimens..."
                          value={labSearchTerm}
                          onChange={(e) => setLabSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="catalog-list-scroll">
                      {CLINICAL_TEST_CATALOG.filter(test => 
                        test.name.toLowerCase().includes(labSearchTerm.toLowerCase()) ||
                        test.code.toLowerCase().includes(labSearchTerm.toLowerCase()) ||
                        test.specimen.toLowerCase().includes(labSearchTerm.toLowerCase())
                      ).map(test => (
                        <div key={test.code} className="catalog-item-glass">
                          <div className="catalog-item-header">
                            <span className="test-code-badge">{test.code}</span>
                            <span className="test-cost-badge">${test.cost.toFixed(2)}</span>
                          </div>
                          <h4 className="test-name">{test.name}</h4>
                          <div className="test-details font-size-12 text-secondary">
                            <div><strong>Specimen:</strong> {test.specimen}</div>
                            <div><strong>Turnaround:</strong> {test.turnaround}</div>
                            <div className="test-ranges-box mt-5">
                              <strong>Reference Ranges:</strong>
                              <p className="ranges-text">{test.ranges}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {CLINICAL_TEST_CATALOG.filter(test => 
                        test.name.toLowerCase().includes(labSearchTerm.toLowerCase()) ||
                        test.code.toLowerCase().includes(labSearchTerm.toLowerCase()) ||
                        test.specimen.toLowerCase().includes(labSearchTerm.toLowerCase())
                      ).length === 0 && (
                        <p className="text-secondary text-center py-10 font-size-12">No matching clinical tests found.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* HEALTH RECORD LOOKUP MODAL (ACCESSIBLE ACROSS DASHBOARDS) */}
      {showHistoryModal && (
        <div className="modal-glass-container animate-fade">
          <div className="emr-chart-modal">
            <div className="modal-header">
              <h3>Electronic Medical Records (EMR) - {historyPatient}</h3>
              <button className="close-btn" onClick={() => setShowHistoryModal(false)}>×</button>
            </div>
            
            <div className="modal-body-scroll">
              {patientHistory.map((h, i) => (
                <div key={h.id} className="timeline-consult-card">
                  <div className="card-header">
                    <h4>Clinical Consultation #{h.id}</h4>
                    <span className="consult-date">{new Date(h.consultation_date).toLocaleString()}</span>
                  </div>
                  <div className="card-info-row font-size-12 text-secondary">
                    <span>Physician: <strong>Dr. {h.doctor_username}</strong></span>
                  </div>
                  <div className="card-details-grid">
                    <div>
                      <h5>Objective Symptoms</h5>
                      <p>{h.symptoms}</p>
                    </div>
                    <div>
                      <h5>Assessment Diagnosis</h5>
                      <p>{h.diagnosis}</p>
                    </div>
                  </div>
                  {h.notes && (
                    <div className="card-notes-block mt-10">
                      <h5>Progress Notes & Recommendations:</h5>
                      <p>{h.notes}</p>
                    </div>
                  )}
                </div>
              ))}
              {patientHistory.length === 0 && (
                <div className="no-records-message">
                  <Heart className="heart-icon animate-pulse" />
                  <p>No historical health records filed in this patient card registry.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
