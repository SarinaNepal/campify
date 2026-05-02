from rest_framework.permissions import BasePermission


class IsThreadParticipant(BasePermission):
    message = 'You are not a participant of this thread.'

    def has_object_permission(self, request, view, obj):
        user = request.user
        return (
            user == obj.proposal.provider or
            user == obj.proposal.requirement.institution
        )