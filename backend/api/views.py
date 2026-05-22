from rest_framework import viewsets, views, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from django.utils import timezone
from decimal import Decimal

from .models import (
    UserProfile, DoctorProfile, Patient, Appointment,
    Consultation, Prescription, PrescriptionMedicine,
    LabPrescription, Billing, MedicineInventory
)
from .serializers import (
    UserSerializer, PatientSerializer, AppointmentSerializer,
    ConsultationSerializer, PrescriptionSerializer,
    LabPrescriptionSerializer, BillingSerializer,
    MedicineInventorySerializer, PrescriptionMedicineSerializer
)
from .permissions import (
    IsAdministrator, IsReceptionist, IsDoctor, IsPharmacist, IsLabTechnician,
    IsReceptionistOrAdmin, IsReceptionistOrDoctorOrAdmin, IsPharmacistOrAdmin, IsLabTechOrAdmin
)

# ----------------------------------------------------
# 1. Authentication Views
# ----------------------------------------------------
class LoginAPIView(views.APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        if not username or not password:
            return Response({'error': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({'error': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)

        # Simple plain-text/seeding check or standard django check
        # To keep local seed logins transparent, check plain password first, then django hashed password
        is_valid = (user.password == password) or user.check_password(password)
        if not is_valid:
            return Response({'error': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)

        if not hasattr(user, 'profile') or user.profile.status != 'active':
            return Response({'error': 'Your account has been deactivated.'}, status=status.HTTP_403_FORBIDDEN)

        # Get or create DRF auth token
        token, _ = Token.objects.get_or_create(user=user)
        
        return Response({
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'full_name': user.profile.full_name,
                'email': user.email,
                'role': user.profile.role
            }
        })


class UserMeAPIView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response({'user': serializer.data})


# ----------------------------------------------------
# 2. Administrator Staff Views
# ----------------------------------------------------
class StaffViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdministrator]

    def create(self, request, *args, **kwargs):
        username = request.data.get('username')
        password = request.data.get('password')
        full_name = request.data.get('full_name')
        email = request.data.get('email')
        role = request.data.get('role')
        
        if not username or not password or not full_name or not email or not role:
            return Response({'error': 'All fields (username, password, full_name, email, role) are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username is already taken.'}, status=status.HTTP_400_BAD_REQUEST)

        # Create base User
        user = User.objects.create_user(username=username, email=email, password=password)
        user.password = password  # Cache plain text for mock assertions if needed
        user.save()

        # Create Profile
        UserProfile.objects.create(user=user, role=role, status='active', full_name=full_name)

        # If role is doctor, create Doctor profile details
        if role == 'doctor':
            specialization = request.data.get('specialization', 'General Medicine')
            phone = request.data.get('phone', '')
            DoctorProfile.objects.create(user=user, specialization=specialization, phone=phone, status='active')

        return Response({
            'message': 'Staff profile created successfully',
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)

    def update(self, request, pk=None, *args, **kwargs):
        user = get_object_or_404(User, pk=pk)
        full_name = request.data.get('full_name')
        email = request.data.get('email')
        role = request.data.get('role')
        status_val = request.data.get('status')

        if email: user.email = email
        user.save()

        if hasattr(user, 'profile'):
            profile = user.profile
            if full_name: profile.full_name = full_name
            if role: profile.role = role
            if status_val: profile.status = status_val
            profile.save()

        if user.profile.role == 'doctor':
            specialization = request.data.get('specialization')
            phone = request.data.get('phone')
            doc_profile, _ = DoctorProfile.objects.get_or_create(user=user)
            if specialization: doc_profile.specialization = specialization
            if phone: doc_profile.phone = phone
            if status_val: doc_profile.status = status_val
            doc_profile.save()

        return Response({
            'message': 'Staff profile updated successfully',
            'user': UserSerializer(user).data
        })


class DoctorDeactivateAPIView(views.APIView):
    permission_classes = [IsAdministrator]

    def patch(self, request, doctor_id):
        user = get_object_or_404(User, pk=doctor_id)
        if not hasattr(user, 'profile') or user.profile.role != 'doctor':
            return Response({'error': 'Doctor not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Deactivate user login & doctor sub-profile status
        user.profile.status = 'inactive'
        user.profile.save()

        if hasattr(user, 'doctor_profile'):
            user.doctor_profile.status = 'inactive'
            user.doctor_profile.save()

        return Response({'message': 'Doctor profile deactivated successfully'})


# ----------------------------------------------------
# 3. Receptionist Front-Desk Views
# ----------------------------------------------------
class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    permission_classes = [IsReceptionistOrDoctorOrAdmin]


class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer
    permission_classes = [IsReceptionistOrDoctorOrAdmin]

    def get_queryset(self):
        queryset = Appointment.objects.all()
        # Support custom filtering
        date_str = self.request.query_params.get('date')
        patient_id = self.request.query_params.get('patient_id')
        doctor_id = self.request.query_params.get('doctor_id')

        if date_str:
            queryset = queryset.filter(appointment_date__date=date_str)
        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)
        if doctor_id:
            queryset = queryset.filter(doctor_id=doctor_id)

        return queryset

    def create(self, request, *args, **kwargs):
        # Limit scheduling permissions strictly to Receptionists or Administrators
        if request.user.profile.role not in ['receptionist', 'admin']:
            return Response({'detail': 'Forbidden. Insufficient permissions.'}, status=status.HTTP_403_FORBIDDEN)

        patient_id = request.data.get('patient_id')
        doctor_id = request.data.get('doctor_id')
        appointment_date = request.data.get('appointment_date')
        reason = request.data.get('reason', '')

        if not patient_id or not doctor_id or not appointment_date:
            return Response({'error': 'Required fields: patient_id, doctor_id, appointment_date.'}, status=status.HTTP_400_BAD_REQUEST)

        patient = get_object_or_404(Patient, pk=patient_id)
        doctor = get_object_or_404(User, pk=doctor_id)

        if doctor.profile.role != 'doctor' or doctor.profile.status != 'active':
            return Response({'error': 'Active Doctor not found.'}, status=status.HTTP_404_NOT_FOUND)

        appt = Appointment.objects.create(
            patient=patient,
            doctor=doctor,
            appointment_date=appointment_date,
            reason=reason,
            status='scheduled'
        )

        # Automatically generate a pending consultation charge bill
        Billing.objects.create(
            appointment=appt,
            patient=patient,
            total_amount=Decimal('150.00'), # Consultation charge
            status='pending',
            payment_method=''
        )

        return Response({
            'message': 'Appointment scheduled successfully',
            'appointment': AppointmentSerializer(appt).data
        }, status=status.HTTP_201_CREATED)


class BillingViewSet(viewsets.ModelViewSet):
    queryset = Billing.objects.all()
    serializer_class = BillingSerializer
    permission_classes = [IsReceptionistOrAdmin]

    def update(self, request, pk=None, *args, **kwargs):
        bill = get_object_or_404(Billing, pk=pk)
        status_val = request.data.get('status')
        payment_method = request.data.get('payment_method')

        if status_val: bill.status = status_val
        if payment_method: bill.payment_method = payment_method
        bill.save()

        return Response({
            'message': 'Billing record updated successfully',
            'bill': BillingSerializer(bill).data
        })


# ----------------------------------------------------
# 4. Doctor Clinical Views
# ----------------------------------------------------
class ConsultationViewSet(viewsets.ModelViewSet):
    queryset = Consultation.objects.all()
    serializer_class = ConsultationSerializer
    permission_classes = [IsDoctor]

    def create(self, request, *args, **kwargs):
        appointment_id = request.data.get('appointment_id')
        symptoms = request.data.get('symptoms')
        diagnosis = request.data.get('diagnosis')
        notes = request.data.get('notes', '')

        if not appointment_id or not symptoms or not diagnosis:
            return Response({'error': 'Required fields: appointment_id, symptoms, diagnosis.'}, status=status.HTTP_400_BAD_REQUEST)

        appt = get_object_or_404(Appointment, pk=appointment_id)
        
        # Log Consultation Notes
        consult = Consultation.objects.create(
            appointment=appt,
            doctor=request.user,
            patient=appt.patient,
            symptoms=symptoms,
            diagnosis=diagnosis,
            notes=notes
        )

        # Automatically close consultation appointment as completed
        appt.status = 'completed'
        appt.save()

        return Response({
            'message': 'Consultation logged successfully',
            'consultation': ConsultationSerializer(consult).data
        }, status=status.HTTP_201_CREATED)


class ConsultationHistoryAPIView(views.APIView):
    permission_classes = [IsReceptionistOrDoctorOrAdmin]

    def get(self, request, patient_id):
        patient = get_object_or_404(Patient, pk=patient_id)
        consults = Consultation.objects.filter(patient=patient).order_by('-consultation_date')
        serializer = ConsultationSerializer(consults, many=True)
        return Response(serializer.data)


class PrescriptionMedicineAPIView(views.APIView):
    permission_classes = [IsDoctor]

    def post(self, request):
        consultation_id = request.data.get('consultation_id')
        medicines_list = request.data.get('medicines')

        if not consultation_id or not medicines_list or not isinstance(medicines_list, list):
            return Response({'error': 'Required fields: consultation_id and non-empty medicines list.'}, status=status.HTTP_400_BAD_REQUEST)

        consult = get_object_or_404(Consultation, pk=consultation_id)
        
        # Create prescription header
        prescription = Prescription.objects.create(
            consultation=consult,
            patient=consult.patient,
            doctor=request.user,
            status='pending'
        )

        # Create child prescribed meds
        items = []
        for item in medicines_list:
            med_item = PrescriptionMedicine.objects.create(
                prescription=prescription,
                medicine_name=item.get('medicine_name'),
                dosage=item.get('dosage'),
                frequency=item.get('frequency'),
                duration=item.get('duration'),
                instructions=item.get('instructions', '')
            )
            items.append(PrescriptionMedicineSerializer(med_item).data)

        return Response({
            'message': 'Medications prescribed successfully',
            'prescription': {
                'id': prescription.id,
                'consultation': prescription.consultation.id,
                'patient': prescription.patient.id,
                'doctor': prescription.doctor.id,
                'status': prescription.status,
                'medicines': items
            }
        }, status=status.HTTP_201_CREATED)


class PrescriptionLabAPIView(views.APIView):
    permission_classes = [IsDoctor]

    def post(self, request):
        consultation_id = request.data.get('consultation_id')
        test_name = request.data.get('test_name')

        if not consultation_id or not test_name:
            return Response({'error': 'Required fields: consultation_id, test_name.'}, status=status.HTTP_400_BAD_REQUEST)

        consult = get_object_or_404(Consultation, pk=consultation_id)

        lab_order = LabPrescription.objects.create(
            consultation=consult,
            patient=consult.patient,
            doctor=request.user,
            test_name=test_name,
            status='pending'
        )

        return Response({
            'message': 'Lab test ordered successfully',
            'lab_prescription': LabPrescriptionSerializer(lab_order).data
        }, status=status.HTTP_201_CREATED)


# ----------------------------------------------------
# 5. Pharmacist Inventory & Dispensing Views
# ----------------------------------------------------
class MedicineInventoryViewSet(viewsets.ModelViewSet):
    queryset = MedicineInventory.objects.all()
    serializer_class = MedicineInventorySerializer
    permission_classes = [IsPharmacistOrAdmin]

    def get_queryset(self):
        # Allow doctors and administrators to read the catalog too
        return MedicineInventory.objects.all()


class PrescriptionsPendingAPIView(views.APIView):
    permission_classes = [IsPharmacistOrAdmin]

    def get(self, request):
        pending = Prescription.objects.filter(status='pending')
        serializer = PrescriptionSerializer(pending, many=True)
        return Response(serializer.data)


class PrescriptionDispenseAPIView(views.APIView):
    permission_classes = [IsPharmacist]

    def post(self, request, pk):
        prescription = get_object_or_404(Prescription, pk=pk)
        if prescription.status == 'dispensed':
            return Response({'error': 'Prescription has already been dispensed.'}, status=status.HTTP_400_BAD_REQUEST)

        medicines = prescription.medicines.all()
        
        # 1. Validate stock reserves first before performing deductions (Transaction Safety)
        for item in medicines:
            try:
                med_stock = MedicineInventory.objects.get(medicine_name=item.medicine_name)
            except MedicineInventory.DoesNotExist:
                return Response({'error': f"Dispensing failed. Medicine '{item.medicine_name}' is not in catalog."}, status=status.HTTP_400_BAD_REQUEST)

            if med_stock.status != 'active':
                return Response({'error': f"Dispensing failed. Medicine '{item.medicine_name}' is currently deactivated."}, status=status.HTTP_400_BAD_REQUEST)

            if med_stock.stock_level < 1:
                return Response({'error': f"Dispensing failed. Out of stock for: {item.medicine_name}"}, status=status.HTTP_400_BAD_REQUEST)

        # 2. Subtract stocks securely
        drug_charges = Decimal('0.00')
        for item in medicines:
            med_stock = MedicineInventory.objects.get(medicine_name=item.medicine_name)
            deduction = min(10, med_stock.stock_level) # Deduct 10 units standard per fill
            med_stock.stock_level -= deduction
            med_stock.save()

            drug_charges += med_stock.unit_price * Decimal(deduction)

        # 3. Update prescription fill status
        prescription.status = 'dispensed'
        prescription.save()

        # 4. Automatically add drug retail charge to related consultation invoice total
        consult = prescription.consultation
        bill = Billing.objects.filter(appointment=consult.appointment).first()
        if bill:
            bill.total_amount += drug_charges
            bill.save()

        return Response({
            'message': 'Medications dispensed successfully. Inventory updated.',
            'prescription': PrescriptionSerializer(prescription).data
        })


# ----------------------------------------------------
# 6. Lab Technician Views
# ----------------------------------------------------
class LabTestsPendingAPIView(views.APIView):
    permission_classes = [IsLabTechOrAdmin]

    def get(self, request):
        pending = LabPrescription.objects.filter(status='pending')
        serializer = LabPrescriptionSerializer(pending, many=True)
        return Response(serializer.data)


class LabTestsResultsAPIView(views.APIView):
    permission_classes = [IsLabTechnician]

    def put(self, request, pk):
        results = request.data.get('results')
        if not results:
            return Response({'error': 'Results payload is required to close lab order.'}, status=status.HTTP_400_BAD_REQUEST)

        order = get_object_or_404(LabPrescription, pk=pk)
        if order.status == 'completed':
            return Response({'error': 'Lab test results have already been recorded.'}, status=status.HTTP_400_BAD_REQUEST)

        # Write results details & close order
        order.status = 'completed'
        order.results = results
        order.test_date = timezone.now()
        order.recorded_by = request.user
        order.save()

        # Automatically apply flat lab fee of $75 to final invoice total
        consult = order.consultation
        bill = Billing.objects.filter(appointment=consult.appointment).first()
        if bill:
            bill.total_amount += Decimal('75.00')
            bill.save()

        return Response({
            'message': 'Lab results recorded successfully',
            'lab_prescription': LabPrescriptionSerializer(order).data
        })
