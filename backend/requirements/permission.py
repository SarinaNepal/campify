from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsRequirementOwner(BasePermission):
    """Only the institution that created the requirement can edit/delete it."""
    message = 'You do not own this requirement.'

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return obj.institution == request.user