# Novacare CMS — Advanced Clinic Management System

Novacare CMS is a premium, high-fidelity, and secure enterprise Hospital Management System designed to streamline medical administrative, clinical, pharmacy, and diagnostic operations. 

The system implements strict **Role-Based Access Control (RBAC)** across five tailored user roles, powered by a secure **Python Django + Django REST Framework (DRF)** REST API backend, an **SQLite relational database**, and a visually stunning **React Single-Page Dashboard UI** built with custom **Glassmorphism Vanilla CSS**.

---

##  Roster & Demo Login Credentials

The system seeds the database with predefined profiles for instant access. You can click any autofill card on the login screen or enter these credentials:

| Authorized Role | Username | Password | Full Name | Specialty / Description |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `adminpass123` | Dr. Elizabeth Vance | Global system operations, staff profiles, specializations. |
| **Receptionist** | `receptionist` | `receppass123` | Clara Oswald | Front-desk scheduling, patient registration, invoices, payments. |
| **Doctor** | `doctor` | `docpass123` | Dr. Gregory House | Diagnostic Cardiology. |
| **Pharmacist** | `pharmacist` | `pharmpass123` | Dr. Raymond Sanger | Dispenses prescriptions, manages drug inventory. |
| **Lab Technician** | `labtech` | `labpass123` | Dr. Jemma Simmons | Diagnostic tests queue, blood panels, records results. |

---

##  Easy Installation & Setup

Novacare CMS is engineered with a **Single-Port Delivery Architecture**. By compiling the React frontend production assets directly into Django's static asset folder, the entire stack runs seamlessly on a single port (`http://127.0.0.1:8000`) with zero CORS configurations or dual-process orchestration!

### Step 1: Initialize Python Django Backend
1. Make sure you have **Python 3.x** installed.
2. Navigate to the backend directory:
   ```bash
   cd D:\CMS_PROJ\backend
   ```
3. Install standard requirements (Django and Django REST Framework are the only direct dependencies):
   ```bash
   pip install django djangorestframework
   ```
4. Run relational database migrations to build your SQLite schema:
   ```bash
   python manage.py makemigrations api
   python manage.py migrate
   ```
5. Seed the database with the preloaded clinic roster, medicines inventory, and active transaction logs:
   ```bash
   python manage.py seed_clinic
   ```

### Step 2: Set Up React Frontend (SPA)
1. Make sure you have **Node.js** installed.
2. Navigate to the frontend directory:
   ```bash
   cd D:\CMS_PROJ\frontend
   ```
3. Install standard React & Vite dev dependencies:
   ```bash
   npm install
   ```
4. Compile the React Single-Page Application assets into Django's static folder:
   ```bash
   npm run build
   ```

### Step 3: Boot the System
Now go back to the `backend/` directory and boot up Django's server:
```bash
cd D:\CMS_PROJ\backend
python manage.py runserver
```
Open your browser and navigate to:
**[http://127.0.0.1:8000](http://127.0.0.1:8000)**

You will instantly be wowed by the glassmorphism authentication screen. Logging into any role (or switching using the Developer Switcher in the top header) will trigger a smooth CSS morph shift changing themes from purple (Admin), orange (Receptionist), teal (Doctor), green (Pharmacist), to magenta (Lab Technician) instantly!

---

##  Running Automated Integration Tests

We have written a highly thorough E2E Python integration test suite `test-suite.py` that executes E2E clinic workflows and verifies RBAC permissions:
* Verifies valid and invalid login attempts
* Confirms RBAC access limits (e.g., blocks receptionists from enrolling staff)
* Runs a complete clinical life cycle (Patient Registry ➔ Booking Appt ➔ Auto invoice of $150 ➔ Doctor Consult Diagnosis ➔ Rx Prescription ➔ Lab Diagnostics Order ➔ Pharmacist dispense with stock drop and price updates ➔ Lab Tech result uploads and lab fee additions ➔ Receptionist invoice payment).

To run the automated tests, navigate to the root directory `D:\CMS_PROJ\` and execute:
```bash
python test-suite.py
```
The test suite will dynamically spawn a test server, execute all steps synchronously, check assertions, shut down cleanly, and report a full audit log!
