from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from account.permission import IsProvider, IsInstitution, IsEmailVerified
from messaging.models import Thread
from .models import Proposal, ProposalStatusLog
from .permissions import IsProposalProvider, IsProposalRequirementOwner
from .serializers import ProposalSerializer, ProposalStatusSerializer


class ProposalListCreateView(generics.ListCreateAPIView):
    serializer_class = ProposalSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsEmailVerified(), IsProvider()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.is_provider:
            return Proposal.objects.filter(
                provider=user).select_related('requirement', 'provider')
        if user.is_institution:
            return Proposal.objects.filter(
                requirement__institution=user).select_related('requirement', 'provider')
        return Proposal.objects.none()

    def perform_create(self, serializer):
        serializer.save(provider=self.request.user)


class ProposalDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ProposalSerializer

    def get_permissions(self):
        if self.request.method in ['PATCH', 'PUT']:
            return [IsProvider(), IsProposalProvider()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.is_provider:
            return Proposal.objects.filter(provider=user)
        if user.is_institution:
            return Proposal.objects.filter(requirement__institution=user)
        return Proposal.objects.none()

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.status != 'submitted':
            return Response(
                {'error': 'You can only edit a proposal that is still submitted.'},
                status=status.HTTP_400_BAD_REQUEST)
        return super().update(request, *args, **kwargs)


class ProposalStatusView(APIView):

    def get_object(self, pk):
        try:
            return Proposal.objects.get(pk=pk)
        except Proposal.DoesNotExist:
            from rest_framework.exceptions import NotFound
            raise NotFound('Proposal not found.')

    def _change_status(self, request, pk, new_status):
        proposal = self.get_object(pk)
        user = request.user

        if new_status == 'withdrawn':
            if proposal.provider != user:
                raise PermissionDenied('Only the provider can withdraw.')
        else:
            if proposal.requirement.institution != user:
                raise PermissionDenied('Only the institution can perform this action.')

        serializer = ProposalStatusSerializer(
            data={'status': new_status, 'note': request.data.get('note', '')},
            context={'instance': proposal}
        )
        serializer.is_valid(raise_exception=True)

        old_status = proposal.status
        proposal.status = new_status
        proposal.save(update_fields=['status', 'updated_at'])

        ProposalStatusLog.objects.create(
            proposal=proposal,
            old_status=old_status,
            new_status=new_status,
            changed_by=user,
            note=serializer.validated_data.get('note', '')
        )

        if new_status == 'accepted':
            Thread.objects.get_or_create(proposal=proposal)

        return Response(ProposalSerializer(proposal).data)

    def post(self, request, pk, action):
        allowed_actions = ['shortlist', 'accept', 'reject', 'withdraw']
        if action not in allowed_actions:
            return Response(
                {'error': 'Invalid action.'},
                status=status.HTTP_400_BAD_REQUEST)
        action_map = {
            'shortlist': 'shortlisted',
            'accept': 'accepted',
            'reject': 'rejected',
            'withdraw': 'withdrawn',
        }
        return self._change_status(request, pk, action_map[action])