from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    LoginAPIView, UserMeAPIView, StaffViewSet, DoctorDeactivateAPIView,
    PatientViewSet, AppointmentViewSet, BillingViewSet,
    ConsultationViewSet, ConsultationHistoryAPIView,
    PrescriptionMedicineAPIView, PrescriptionLabAPIView,
    MedicineInventoryViewSet, PrescriptionsPendingAPIView,
    PrescriptionDispenseAPIView, LabTestsPendingAPIView,
    LabTestsResultsAPIView
)

# Using DRF DefaultRouter for standard ViewSets
router = DefaultRouter()
router.register(r'staff', StaffViewSet, basename='staff')
router.register(r'patients', PatientViewSet, basename='patients')
router.register(r'appointments', AppointmentViewSet, basename='appointments')
router.register(r'billing', BillingViewSet, basename='billing')
router.register(r'consultations', ConsultationViewSet, basename='consultations')
router.register(r'medicines', MedicineInventoryViewSet, basename='medicines')

urlpatterns = [
    # Router views
    path('', include(router.urls)),
    
    # Custom API endpoints
    path('auth/login/', LoginAPIView.as_view(), name='login'),
    path('auth/me/', UserMeAPIView.as_view(), name='me'),
    path('doctors/<int:doctor_id>/deactivate/', DoctorDeactivateAPIView.as_view(), name='doctor-deactivate'),
    path('consultations/history/<int:patient_id>/', ConsultationHistoryAPIView.as_view(), name='consultation-history'),
    path('prescriptions/medicine/', PrescriptionMedicineAPIView.as_view(), name='prescription-medicine'),
    path('prescriptions/lab/', PrescriptionLabAPIView.as_view(), name='prescription-lab'),
    path('prescriptions/pending/', PrescriptionsPendingAPIView.as_view(), name='prescriptions-pending'),
    path('prescriptions/<int:pk>/dispense/', PrescriptionDispenseAPIView.as_view(), name='prescription-dispense'),
    path('labtests/pending/', LabTestsPendingAPIView.as_view(), name='labtests-pending'),
    path('labtests/results/<int:pk>/', LabTestsResultsAPIView.as_view(), name='labtests-results'),
]
