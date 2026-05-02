from rest_framework.permissions import BasePermission


class IsRatingReviewer(BasePermission):
    message = 'Only the institution that left this rating can modify it.'

    def has_object_permission(self, request, view, obj):
        return obj.reviewer == request.user


class IsRatingProvider(BasePermission):
    message = 'Only the provider of this proposal can respond to the rating.'

    def has_object_permission(self, request, view, obj):
        return obj.proposal.provider == request.user