from django.db import models
from django.contrib.auth.models import User

# ----------------------------------------------------
# 1. User Profiles & Authorization Models
# ----------------------------------------------------
class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('admin', 'Administrator'),
        ('receptionist', 'Receptionist'),
        ('doctor', 'Doctor'),
        ('pharmacist', 'Pharmacist'),
        ('lab_tech', 'Lab Technician'),
    ]
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    full_name = models.CharField(max_length=150)

    def __str__(self):
        return f"{self.full_name} ({self.role})"


class DoctorProfile(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='doctor_profile')
    specialization = models.CharField(max_length=100, default='General Practice')
    phone = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')

    def __str__(self):
        return f"Dr. {self.user.username} - {self.specialization}"


# ----------------------------------------------------
# 2. Patient & Consultations Core Models
# ----------------------------------------------------
class Patient(models.Model):
    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    ]

    full_name = models.CharField(max_length=150)
    email = models.EmailField(blank=True, default='')
    phone = models.CharField(max_length=20)
    date_of_birth = models.DateField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    address = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name


class Appointment(models.Model):
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='appointments')
    doctor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='doctor_appointments')
    appointment_date = models.DateTimeField()
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='scheduled')
    reason = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Appt #{self.id} - {self.patient.full_name} with Dr. {self.doctor.username}"


class Consultation(models.Model):
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name='consultations')
    doctor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='doctor_consultations')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='patient_consultations')
    consultation_date = models.DateTimeField(auto_now_add=True)
    symptoms = models.TextField()
    diagnosis = models.TextField()
    notes = models.TextField(blank=True, default='')

    def __str__(self):
        return f"Consult #{self.id} for {self.patient.full_name}"


# ----------------------------------------------------
# 3. Clinical Orders & Logistics Models
# ----------------------------------------------------
class Prescription(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Fill'),
        ('dispensed', 'Dispensed'),
    ]

    consultation = models.ForeignKey(Consultation, on_delete=models.CASCADE, related_name='prescriptions')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='prescriptions')
    doctor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='doctor_prescriptions')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prescription #{self.id} - {self.status.upper()}"


class PrescriptionMedicine(models.Model):
    prescription = models.ForeignKey(Prescription, on_delete=models.CASCADE, related_name='medicines')
    medicine_name = models.CharField(max_length=150)
    dosage = models.CharField(max_length=100)
    frequency = models.CharField(max_length=100)
    duration = models.CharField(max_length=100)
    instructions = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.medicine_name} for Pres #{self.prescription.id}"


class LabPrescription(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Testing'),
        ('completed', 'Completed & Signed'),
    ]

    consultation = models.ForeignKey(Consultation, on_delete=models.CASCADE, related_name='lab_tests')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='lab_tests')
    doctor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='doctor_lab_tests')
    test_name = models.CharField(max_length=150)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    results = models.TextField(blank=True, default='')
    test_date = models.DateTimeField(null=True, blank=True)
    recorded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='recorded_lab_tests')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Lab #{self.id} - {self.test_name} ({self.status})"


# ----------------------------------------------------
# 4. Financial & Inventory Logistics Models
# ----------------------------------------------------
class Billing(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Unpaid Pending'),
        ('paid', 'Settled PAID'),
    ]

    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name='bills')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='bills')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    payment_method = models.CharField(max_length=50, blank=True, default='')
    invoice_date = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"INV #{self.id} - {self.patient.full_name} - ${self.total_amount}"


class MedicineInventory(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    medicine_name = models.CharField(max_length=150, unique=True)
    stock_level = models.IntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    low_stock_threshold = models.IntegerField(default=10)

    def __str__(self):
        return f"{self.medicine_name} ({self.stock_level} left)"
