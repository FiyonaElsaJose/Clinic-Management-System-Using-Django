import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from decimal import Decimal

from api.models import (
    UserProfile, DoctorProfile, Patient, Appointment,
    Consultation, Prescription, PrescriptionMedicine,
    LabPrescription, Billing, MedicineInventory
)

class Command(BaseCommand):
    help = 'Seeds the database with standard clinic roles, patients, inventory, and initial transactions'

    def handle(self, *args, **options):
        self.stdout.write('Clearing existing clinic database data...')
        
        # Clean up database in order of dependencies
        Billing.objects.all().delete()
        LabPrescription.objects.all().delete()
        PrescriptionMedicine.objects.all().delete()
        Prescription.objects.all().delete()
        Consultation.objects.all().delete()
        Appointment.objects.all().delete()
        Patient.objects.all().delete()
        DoctorProfile.objects.all().delete()
        UserProfile.objects.all().delete()
        MedicineInventory.objects.all().delete()
        
        # Keep superusers, delete other seeded users
        User.objects.filter(is_superuser=False).delete()

        self.stdout.write('Seeding roles and users...')
        
        # 1. Seed Clinic Staff Users
        staff_data = [
            {'username': 'admin', 'password': 'adminpass123', 'role': 'admin', 'full_name': 'Dr. Elizabeth Vance', 'email': 'admin@novacare.com'},
            {'username': 'receptionist', 'password': 'receppass123', 'role': 'receptionist', 'full_name': 'Clara Oswald', 'email': 'clara@novacare.com'},
            {'username': 'doctor', 'password': 'docpass123', 'role': 'doctor', 'full_name': 'Dr. Gregory House', 'email': 'house@novacare.com', 'specialization': 'Diagnostic Cardiology', 'phone': '555-0199'},
            {'username': 'pharmacist', 'password': 'pharmpass123', 'role': 'pharmacist', 'full_name': 'Dr. Raymond Sanger', 'email': 'sanger@novacare.com'},
            {'username': 'labtech', 'password': 'labpass123', 'role': 'lab_tech', 'full_name': 'Dr. Jemma Simmons', 'email': 'simmons@novacare.com'},
        ]

        users = {}
        for s in staff_data:
            user = User.objects.create_user(
                username=s['username'],
                email=s['email'],
                password=s['password']
            )
            # Store plain-text password directly for local easy login bypass or verification
            user.password = s['password']
            user.save()
            
            users[s['role']] = user
            
            # Create UserProfile
            UserProfile.objects.create(
                user=user,
                role=s['role'],
                status='active',
                full_name=s['full_name']
            )
            
            # If Doctor, create doctor details
            if s['role'] == 'doctor':
                DoctorProfile.objects.create(
                    user=user,
                    specialization=s['specialization'],
                    phone=s['phone'],
                    status='active'
                )
                
            self.stdout.write(f"  Created user: {s['username']} ({s['role']})")

        # 2. Seed Patient Cards
        self.stdout.write('Seeding patient records...')
        patients = [
            Patient.objects.create(
                full_name='John Doe',
                email='john.doe@example.com',
                phone='555-0101',
                date_of_birth=datetime.date(1985, 5, 12),
                gender='Male',
                address='123 Main St, New York, NY'
            ),
            Patient.objects.create(
                full_name='Jane Smith',
                email='jane.smith@example.com',
                phone='555-0102',
                date_of_birth=datetime.date(1992, 9, 24),
                gender='Female',
                address='456 Oak Ave, Boston, MA'
            ),
            Patient.objects.create(
                full_name='Robert Johnson',
                email='robert.j@example.com',
                phone='555-0103',
                date_of_birth=datetime.date(1970, 11, 3),
                gender='Male',
                address='789 Pine Rd, Chicago, IL'
            )
        ]
        self.stdout.write(f"  Created {len(patients)} patient cards.")

        # 3. Seed Medicines Inventory
        self.stdout.write('Seeding drug inventory...')
        meds = [
            MedicineInventory.objects.create(medicine_name='Paracetamol 500mg', stock_level=150, unit_price=Decimal('5.00'), low_stock_threshold=20),
            MedicineInventory.objects.create(medicine_name='Amoxicillin 250mg', stock_level=60, unit_price=Decimal('12.50'), low_stock_threshold=15),
            MedicineInventory.objects.create(medicine_name='Metformin 850mg', stock_level=120, unit_price=Decimal('8.00'), low_stock_threshold=20),
            MedicineInventory.objects.create(medicine_name='Atorvastatin 20mg', stock_level=8, unit_price=Decimal('18.75'), low_stock_threshold=15), # Low stock!
            MedicineInventory.objects.create(medicine_name='Ibuprofen 400mg', stock_level=200, unit_price=Decimal('6.00'), low_stock_threshold=30),
        ]
        for m in meds:
            self.stdout.write(f"  Stocked {m.medicine_name}: Qty {m.stock_level} (Low limit: {m.low_stock_threshold})")

        # 4. Seed Clinical Transactions (Hydrate and cross-reference roles)
        self.stdout.write('Structuring clinic workflows...')

        # Let's schedule a pending appointment for John Doe
        app_date_john = timezone.now() + datetime.timedelta(days=1)
        appt_john = Appointment.objects.create(
            patient=patients[0],
            doctor=users['doctor'],
            appointment_date=app_date_john,
            status='scheduled',
            reason='Routine hypertension follow-up consultation.'
        )
        # Create corresponding pending billing invoice
        Billing.objects.create(
            appointment=appt_john,
            patient=patients[0],
            total_amount=Decimal('150.00'),
            status='pending',
            payment_method=''
        )
        self.stdout.write('  Scheduled appointment & billing ledger for John Doe.')

        # Let's create an ALREADY completed consultation for Jane Smith to test pharmacist and lab workbench hydration
        app_date_jane = timezone.now() - datetime.timedelta(hours=2)
        appt_jane = Appointment.objects.create(
            patient=patients[1],
            doctor=users['doctor'],
            appointment_date=app_date_jane,
            status='completed',
            reason='Acute fatigue, rapid heart rates, chest congestion.'
        )

        consult_jane = Consultation.objects.create(
            appointment=appt_jane,
            doctor=users['doctor'],
            patient=patients[1],
            symptoms='Elevated resting pulse, persistent chest pressure, shortness of breath on exertion.',
            diagnosis='Mild respiratory congestion with secondary tachycardia.',
            notes='Prescribed Amoxicillin for chest infection, ordered comprehensive Lipid Profile and metabolic panel.'
        )

        # Create billing for Consultation
        bill_jane = Billing.objects.create(
            appointment=appt_jane,
            patient=patients[1],
            total_amount=Decimal('150.00'),
            status='pending',
            payment_method=''
        )

        # Create pending prescription order
        pres_jane = Prescription.objects.create(
            consultation=consult_jane,
            patient=patients[1],
            doctor=users['doctor'],
            status='pending'
        )

        PrescriptionMedicine.objects.create(
            prescription=pres_jane,
            medicine_name='Amoxicillin 250mg',
            dosage='250mg',
            frequency='Three times daily',
            duration='7 Days',
            instructions='Take with water after meals. Complete full course.'
        )

        # Create pending laboratory panel order
        LabPrescription.objects.create(
            consultation=consult_jane,
            patient=patients[1],
            doctor=users['doctor'],
            test_name='Lipid Profile & Serum Electrolytes',
            status='pending'
        )

        self.stdout.write('  Created completed consultation, pending pharmacy prescription, and pending lab panel for Jane Smith.')
        self.stdout.write('Successfully seeded the Novacare CMS Database!')
