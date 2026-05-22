import subprocess
import time
import urllib.request
import urllib.parse
import urllib.error
import json
import sys
import os

# Port to boot test server on
TEST_PORT = 8080
BASE_URL = f"http://127.0.0.1:{TEST_PORT}"

# Global storage for tokens to make requests simple
TOKENS = {}

def make_request(path, method='GET', data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {
        'Content-Type': 'application/json'
    }
    if token:
        headers['Authorization'] = f"Token {token}"
        
    payload = None
    if data:
        payload = json.dumps(data).encode('utf-8')

    req = urllib.request.Request(url, data=payload, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            res_data = response.read().decode('utf-8')
            return response.status, json.loads(res_data) if res_data else {}
    except urllib.error.HTTPError as e:
        err_data = e.read().decode('utf-8')
        try:
            parsed_err = json.loads(err_data)
        except:
            parsed_err = {'error': err_data}
        return e.code, parsed_err
    except Exception as e:
        return 500, {'error': str(e)}

def print_banner(msg):
    print("\n" + "="*80)
    print(f" {msg}")
    print("="*80)

def assert_status(expected, actual, msg):
    if expected == actual:
        print(f"   [PASS] {msg} (Status: {actual})")
    else:
        print(f"   [FAIL] {msg} - Expected: {expected}, Got: {actual}")
        sys.exit(1)

def main():
    print_banner("BOOTING NOVACARE CMS TEST SERVER")
    
    # Locate manage.py relative to script location
    manage_py = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backend', 'manage.py')
    
    # Clear and migrate database before running tests
    print("Initializing test database migrations and seeding...")
    backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backend')
    subprocess.run([sys.executable, manage_py, 'makemigrations', 'api'], cwd=backend_dir, stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable, manage_py, 'migrate'], cwd=backend_dir, stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable, manage_py, 'seed_clinic'], cwd=backend_dir, stdout=subprocess.DEVNULL)
    print("Database seeding completed.")

    # Launch server inside backend Cwd
    proc = subprocess.Popen(
        [sys.executable, manage_py, 'runserver', f'127.0.0.1:{TEST_PORT}', '--noreload'],
        cwd=backend_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    # Wait for server startup
    print("Waiting for local server to bind...")
    time.sleep(2.5)
    
    # Verify server is responding
    try:
        urllib.request.urlopen(f"http://127.0.0.1:{TEST_PORT}/", timeout=2)
        print("Test server responding. Initializing assertion sequences.")
    except Exception as e:
        print(f" Failed to reach test server: {e}")
        proc.terminate()
        sys.exit(1)

    try:
        # ==============================================================
        # 1. VERIFY SYSTEM AUTHENTICATION & TOKENS
        # ==============================================================
        print_banner("1. TESTING AUTHENTICATION ROUTERS")
        
        # Test authenticating as Doctor
        status, body = make_request("/api/auth/login/", "POST", {
            "username": "doctor",
            "password": "docpass123"
        })
        assert_status(200, status, "Authenticate as Doctor (Gregory House)")
        TOKENS['doctor'] = body['token']
        
        # Test authenticating as Receptionist
        status, body = make_request("/api/auth/login/", "POST", {
            "username": "receptionist",
            "password": "receppass123"
        })
        assert_status(200, status, "Authenticate as Receptionist (Clara Oswald)")
        TOKENS['receptionist'] = body['token']

        # Test authenticating as Admin
        status, body = make_request("/api/auth/login/", "POST", {
            "username": "admin",
            "password": "adminpass123"
        })
        assert_status(200, status, "Authenticate as Administrator (Elizabeth Vance)")
        TOKENS['admin'] = body['token']

        # Test authenticating as Pharmacist
        status, body = make_request("/api/auth/login/", "POST", {
            "username": "pharmacist",
            "password": "pharmpass123"
        })
        assert_status(200, status, "Authenticate as Pharmacist (Raymond Sanger)")
        TOKENS['pharmacist'] = body['token']

        # Test authenticating as Lab Technician
        status, body = make_request("/api/auth/login/", "POST", {
            "username": "labtech",
            "password": "labpass123"
        })
        assert_status(200, status, "Authenticate as Lab Tech (Jemma Simmons)")
        TOKENS['labtech'] = body['token']

        # Test invalid password authentication fails
        status, body = make_request("/api/auth/login/", "POST", {
            "username": "admin",
            "password": "wrongpassword"
        })
        assert_status(401, status, "Block unauthorized access attempt (invalid credentials)")

        # ==============================================================
        # 2. VERIFY STRICT ROLE-BASED ACCESS CONTROL (RBAC)
        # ==============================================================
        print_banner("2. VERIFYING SECURE ROLE-BASED ACCESS CONTROLS (RBAC)")

        # Receptionist tries to enrol new staff (Forbidden!)
        status, body = make_request("/api/staff/", "POST", {
            "username": "unauthorized_doc",
            "password": "somepassword123",
            "full_name": "Dr. Hacker",
            "email": "hacker@clinic.com",
            "role": "doctor"
        }, token=TOKENS['receptionist'])
        assert_status(403, status, "Block Receptionist from enrolling clinical staff")

        # Administrator creates a new Doctor profile
        status, body = make_request("/api/staff/", "POST", {
            "username": "dr_test",
            "password": "drtestpass123",
            "full_name": "Dr. Test Cardiologist",
            "email": "dr.test@novacare.com",
            "role": "doctor",
            "specialization": "Clinical Cardiology",
            "phone": "555-0105"
        }, token=TOKENS['admin'])
        assert_status(201, status, "Allow Administrator to enroll new Cardiologist")
        new_doc_id = body['user']['id']

        # ==============================================================
        # 3. COMPLETE CLINICAL LIFECYCLE TRANSACTION FLOW
        # ==============================================================
        print_banner("3. TESTING WORKFLOW INTEGRATION: PATIENT ENROLLMENT TO BILL SETTLEMENT")

        # Step 3.1: Receptionist registers a new patient
        status, body = make_request("/api/patients/", "POST", {
            "full_name": "Alice Wonderland",
            "email": "alice@wonder.com",
            "phone": "555-0107",
            "date_of_birth": "1995-04-10",
            "gender": "Female",
            "address": "45 Rabbit Hole Rd"
        }, token=TOKENS['receptionist'])
        assert_status(201, status, "Receptionist enrols new patient card (Alice Wonderland)")
        patient_id = body['id']

        # Step 3.2: Receptionist schedules an appointment (creating a $150 consult bill automatically!)
        status, body = make_request("/api/appointments/", "POST", {
            "patient_id": patient_id,
            "doctor_id": new_doc_id,
            "appointment_date": "2026-06-01T10:00:00Z",
            "reason": "Experiencing rapid heart rates and chest congestion"
        }, token=TOKENS['receptionist'])
        assert_status(201, status, "Receptionist schedules consultation with Dr. Test")
        appt_id = body['appointment']['id']

        # Verify billing ledger shows $150 pending fee
        status, bills = make_request("/api/billing/", "GET", token=TOKENS['receptionist'])
        alice_bill = next((b for b in bills if b['appointment'] == appt_id), None)
        if alice_bill:
            print(f"  [PASS] Automatically initialized consultation bill found: ${alice_bill['total_amount']}")
        else:
            print("  [FAIL] Automated billing creation did not log.")
            sys.exit(1)

        # Step 3.3: Doctor conducts consultation -> Completes appointment
        # Get Dr. Test's token
        status, body = make_request("/api/auth/login/", "POST", {
            "username": "dr_test",
            "password": "drtestpass123"
        })
        dr_test_token = body['token']

        status, body = make_request("/api/consultations/", "POST", {
            "appointment_id": appt_id,
            "symptoms": "Auscultation reveals rapid tachycardia, blood pressure elevated to 145/95.",
            "diagnosis": "Sinus Tachycardia with secondary stress indicators.",
            "notes": "Prescribed Metformin, ordered full Serum Lipids profile panel."
        }, token=dr_test_token)
        assert_status(201, status, "Doctor files objective symptoms & diagnosis assessed")
        consult_id = body['consultation']['id']

        # Step 3.4: Doctor prescribes Paracetamol 500mg
        status, body = make_request("/api/prescriptions/medicine/", "POST", {
            "consultation_id": consult_id,
            "medicines": [
                {
                    "medicine_name": "Paracetamol 500mg",
                    "dosage": "500mg",
                    "frequency": "Twice daily as needed",
                    "duration": "5 Days",
                    "instructions": "Take with water after food."
                }
              ]
        }, token=dr_test_token)
        assert_status(201, status, "Doctor writes pharmaceutical prescription prescription")
        prescription_id = body['prescription']['id']

        # Step 3.5: Doctor orders lab test
        status, body = make_request("/api/prescriptions/lab/", "POST", {
            "consultation_id": consult_id,
            "test_name": "Serum Lipids Profile"
        }, token=dr_test_token)
        assert_status(201, status, "Doctor orders Serum Lipids laboratory panel")
        lab_test_id = body['lab_prescription']['id']

        # Step 3.6: Pharmacist dispenses prescription (deducting stock, adding price to bill!)
        # Check stock of Paracetamol 500mg before dispense
        status, meds = make_request("/api/medicines/", "GET", token=TOKENS['pharmacist'])
        para_med = next(m for m in meds if m['medicine_name'] == "Paracetamol 500mg")
        pre_stock = para_med['stock_level']
        para_price = float(para_med['unit_price'])

        status, body = make_request(f"/api/prescriptions/{prescription_id}/dispense/", "POST", token=TOKENS['pharmacist'])
        assert_status(200, status, "Pharmacist fills & dispenses medications to patient")

        # Confirm stock dropped by 10
        status, meds = make_request("/api/medicines/", "GET", token=TOKENS['pharmacist'])
        para_med = next(m for m in meds if m['medicine_name'] == "Paracetamol 500mg")
        post_stock = para_med['stock_level']
        if pre_stock - post_stock == 10:
            print("   [PASS] Stock levels safely reduced by 10 units")
        else:
            print(f"  [FAIL] Inventory stock deduction failed. Pre: {pre_stock}, Post: {post_stock}")
            sys.exit(1)

        # Confirm bill was updated by retail cost of drug ($5 * 10 = $50) -> total should be $150 + $50 = $200
        status, bills = make_request("/api/billing/", "GET", token=TOKENS['receptionist'])
        alice_bill = next(b for b in bills if b['appointment'] == appt_id)
        expected_total = 150.00 + (para_price * 10)
        if float(alice_bill['total_amount']) == expected_total:
            print(f"  [PASS] Retail drug cost added to outstanding invoice total: ${alice_bill['total_amount']}")
        else:
            print(f"  [FAIL] Billing amount update failed. Expected: {expected_total}, Got: {alice_bill['total_amount']}")
            sys.exit(1)

        # Step 3.7: Lab Tech records diagnostic findings (attaching $75 lab fee)
        status, body = make_request(f"/api/labtests/results/{lab_test_id}/", "PUT", {
            "results": "Total Cholesterol: 220 mg/dL (Borderline High), Triglycerides: 140 mg/dL (Normal)."
        }, token=TOKENS['labtech'])
        assert_status(200, status, "Lab Technician uploads diagnostic findings & signs report")

        # Confirm bill has flat $75 lab fee added -> total should be $200 + $75 = $275
        status, bills = make_request("/api/billing/", "GET", token=TOKENS['receptionist'])
        alice_bill = next(b for b in bills if b['appointment'] == appt_id)
        expected_total += 75.00
        if float(alice_bill['total_amount']) == expected_total:
            print(f"   [PASS] Flat laboratory diagnostic fee appended: ${alice_bill['total_amount']}")
        else:
            print(f"   [FAIL] Billing lab fee addition failed. Expected: {expected_total}, Got: {alice_bill['total_amount']}")
            sys.exit(1)

        # Step 3.8: Receptionist settles the payment
        status, body = make_request(f"/api/billing/{alice_bill['id']}/", "PUT", {
            "status": "paid",
            "payment_method": "Credit Card"
        }, token=TOKENS['receptionist'])
        assert_status(200, status, "Receptionist signs off and settles patient invoice")

        # Confirm ledger is updated
        status, bills = make_request("/api/billing/", "GET", token=TOKENS['receptionist'])
        alice_bill = next(b for b in bills if b['appointment'] == appt_id)
        if alice_bill['status'] == 'paid' and alice_bill['payment_method'] == 'Credit Card':
            print("  [PASS] Transaction ledger settled as settled PAID via Credit Card")
        else:
            print("  [FAIL] Payment log update failed.")
            sys.exit(1)

        print_banner("SUCCESS: ALL NOVACARE INTEGRATED WORKFLOW TESTS COMPLETED!")
        
    finally:
        # Shut down test server
        print("Terminating testing server process cleanly...")
        proc.terminate()
        proc.wait()
        print("Server shutdown complete.")

if __name__ == '__main__':
    main()
