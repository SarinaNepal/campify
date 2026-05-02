from rest_framework.permissions import BasePermission


class IsInstitution(BasePermission):
    message = 'Only institution accounts can perform this action.'

    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role == 'institution'
        )


class IsProvider(BasePermission):
    message = 'Only provider accounts can perform this action.'

    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role == 'provider'
        )


class IsEmailVerified(BasePermission):
    message = 'Please verify your email before continuing.'

    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.is_email_verified
        )