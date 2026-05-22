from rest_framework import permissions

class IsAdministrator(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.role == 'admin' and
            request.user.profile.status == 'active'
        )


class IsReceptionist(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.role == 'receptionist' and
            request.user.profile.status == 'active'
        )


class IsDoctor(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.role == 'doctor' and
            request.user.profile.status == 'active'
        )


class IsPharmacist(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.role == 'pharmacist' and
            request.user.profile.status == 'active'
        )


class IsLabTechnician(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.role == 'lab_tech' and
            request.user.profile.status == 'active'
        )


# Compound permission helpers
class IsReceptionistOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated and hasattr(request.user, 'profile')):
            return False
        if request.user.profile.status != 'active':
            return False
        return request.user.profile.role in ['receptionist', 'admin']


class IsReceptionistOrDoctorOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated and hasattr(request.user, 'profile')):
            return False
        if request.user.profile.status != 'active':
            return False
        return request.user.profile.role in ['receptionist', 'doctor', 'admin']


class IsPharmacistOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated and hasattr(request.user, 'profile')):
            return False
        if request.user.profile.status != 'active':
            return False
        return request.user.profile.role in ['pharmacist', 'admin']


class IsLabTechOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated and hasattr(request.user, 'profile')):
            return False
        if request.user.profile.status != 'active':
            return False
        return request.user.profile.role in ['lab_tech', 'admin']
