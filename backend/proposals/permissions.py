from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsProposalProvider(BasePermission):
    message = 'Only the provider who submitted this proposal can perform this action.'

    def has_object_permission(self, request, view, obj):
        return obj.provider == request.user


class IsProposalRequirementOwner(BasePermission):
    message = 'Only the institution that owns this requirement can perform this action.'

    def has_object_permission(self, request, view, obj):
        return obj.requirement.institution == request.user