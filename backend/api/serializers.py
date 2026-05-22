from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    UserProfile, DoctorProfile, Patient, Appointment,
    Consultation, Prescription, PrescriptionMedicine,
    LabPrescription, Billing, MedicineInventory
)

# ----------------------------------------------------
# 1. User Profiles & Staff Serializers
# ----------------------------------------------------
class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['role', 'status', 'full_name']


class DoctorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorProfile
        fields = ['specialization', 'phone', 'status']


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    doctor_profile = DoctorProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'profile', 'doctor_profile']


# ----------------------------------------------------
# 2. Patient & Consultation Serializers
# ----------------------------------------------------
class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = '__all__'


class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)
    patient_phone = serializers.CharField(source='patient.phone', read_only=True)
    doctor_name = serializers.CharField(source='doctor.profile.full_name', read_only=True)
    doctor_specialization = serializers.CharField(source='doctor.doctor_profile.specialization', default='Medicine', read_only=True)

    class Meta:
        model = Appointment
        fields = '__all__'


class PrescriptionMedicineSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrescriptionMedicine
        fields = '__all__'
        extra_kwargs = {'prescription': {'required': False}}


class PrescriptionSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.profile.full_name', read_only=True)
    medicines = PrescriptionMedicineSerializer(many=True, read_only=True)

    class Meta:
        model = Prescription
        fields = '__all__'


class LabPrescriptionSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.profile.full_name', read_only=True)
    recorded_by_name = serializers.CharField(source='recorded_by.profile.full_name', read_only=True)

    class Meta:
        model = LabPrescription
        fields = '__all__'


class ConsultationSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.profile.full_name', read_only=True)
    appointment_reason = serializers.CharField(source='appointment.reason', read_only=True)
    prescription = serializers.SerializerMethodField()
    lab_tests = serializers.SerializerMethodField()

    class Meta:
        model = Consultation
        fields = '__all__'

    def get_prescription(self, obj):
        pres = Prescription.objects.filter(consultation=obj).first()
        if pres:
            return PrescriptionSerializer(pres).data
        return None

    def get_lab_tests(self, obj):
        tests = LabPrescription.objects.filter(consultation=obj)
        return LabPrescriptionSerializer(tests, many=True).data


# ----------------------------------------------------
# 3. Billing & Inventory Serializers
# ----------------------------------------------------
class BillingSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)
    patient_phone = serializers.CharField(source='patient.phone', read_only=True)
    appointment_date = serializers.CharField(source='appointment.appointment_date', read_only=True)
    doctor_name = serializers.CharField(source='appointment.doctor.profile.full_name', read_only=True)

    class Meta:
        model = Billing
        fields = '__all__'


class MedicineInventorySerializer(serializers.ModelSerializer):
    is_low_stock = serializers.SerializerMethodField()

    class Meta:
        model = MedicineInventory
        fields = '__all__'

    def get_is_low_stock(self, obj):
        return obj.stock_level <= obj.low_stock_threshold
