from django.shortcuts import render

# Create your views here.
from rest_framework import generics, status, filters
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend

from apps.accounts.permissions import IsInstitution, IsEmailVerified
from .models import Requirement, RequirementFile, SkillTag
from .permissions import IsRequirementOwner
from .serializers import (
    RequirementSerializer,
    RequirementStatusSerializer,
    RequirementFileSerializer,
    SkillTagSerializer,
)


# ── Skill tags (public, read-only) ────────

class SkillTagListView(generics.ListAPIView):
    queryset         = SkillTag.objects.all()
    serializer_class = SkillTagSerializer
    permission_classes = [AllowAny]


# ── Requirements ──────────────────────────

class RequirementListCreateView(generics.ListCreateAPIView):
    serializer_class = RequirementSerializer
    filter_backends  = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'delivery_mode']
    search_fields    = ['title', 'description']
    ordering_fields  = ['created_at', 'deadline', 'budget_max']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsEmailVerified(), IsInstitution()]
        return [AllowAny()]

    def get_queryset(self):
        user = self.request.user

        # Unauthenticated or providers → open requirements only
        if not user.is_authenticated or user.is_provider:
            return (Requirement.objects
                    .filter(status='open')
                    .select_related('institution__institution_profile')
                    .prefetch_related('skills', 'files'))

        # Institutions → their own requirements only
        if user.is_institution:
            return (Requirement.objects
                    .filter(institution=user)
                    .select_related('institution__institution_profile')
                    .prefetch_related('skills', 'files'))

        return Requirement.objects.none()

    def perform_create(self, serializer):
        serializer.save(institution=self.request.user)


class RequirementDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = RequirementSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsEmailVerified(), IsInstitution(), IsRequirementOwner()]

    def get_queryset(self):
        return (Requirement.objects
                .select_related('institution__institution_profile')
                .prefetch_related('skills', 'files'))

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        # Only drafts or cancelled requirements can be deleted
        if instance.status not in ['draft', 'cancelled']:
            return Response(
                {'error': 'Only draft or cancelled requirements can be deleted.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        instance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class RequirementStatusView(APIView):
    """
    PATCH /requirements/<id>/status/
    Institution moves requirement through its lifecycle.
    """
    permission_classes = [IsEmailVerified, IsInstitution]

    def get_object(self, pk):
        try:
            obj = Requirement.objects.get(pk=pk)
        except Requirement.DoesNotExist:
            from rest_framework.exceptions import NotFound
            raise NotFound('Requirement not found.')
        if obj.institution != self.request.user:
            raise PermissionDenied('You do not own this requirement.')
        return obj

    def patch(self, request, pk):
        requirement = self.get_object(pk)
        serializer  = RequirementStatusSerializer(
            data=request.data,
            context={'instance': requirement}
        )
        serializer.is_valid(raise_exception=True)
        requirement.status = serializer.validated_data['status']
        requirement.save(update_fields=['status'])
        return Response(RequirementSerializer(requirement).data)


# ── Requirement file upload ────────────────

class RequirementFileUploadView(APIView):
    """
    POST /requirements/<id>/files/   — upload attachment
    DELETE /requirements/<id>/files/<file_id>/  — remove attachment
    """
    permission_classes = [IsEmailVerified, IsInstitution]
    parser_classes     = [MultiPartParser, FormParser]

    def _get_requirement(self, pk, user):
        try:
            req = Requirement.objects.get(pk=pk)
        except Requirement.DoesNotExist:
            from rest_framework.exceptions import NotFound
            raise NotFound('Requirement not found.')
        if req.institution != user:
            raise PermissionDenied('You do not own this requirement.')
        return req

    def post(self, request, pk):
        requirement = self._get_requirement(pk, request.user)
        serializer  = RequirementFileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(requirement=requirement)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def delete(self, request, pk, file_id):
        requirement = self._get_requirement(pk, request.user)
        try:
            f = RequirementFile.objects.get(id=file_id, requirement=requirement)
        except RequirementFile.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        f.file.delete(save=False)   # remove from storage too
        f.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)