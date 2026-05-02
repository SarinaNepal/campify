from django.db import models as django_models
from rest_framework import generics
from rest_framework.exceptions import PermissionDenied, NotFound
from rest_framework.permissions import IsAuthenticated

from .models import Thread, Message, MessageReadReceipt
from .permissions import IsThreadParticipant
from .serializers import ThreadSerializer, MessageSerializer


class ThreadListView(generics.ListAPIView):
    serializer_class   = ThreadSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Thread.objects.filter(
            django_models.Q(proposal__provider=user) |
            django_models.Q(proposal__requirement__institution=user)
        ).select_related('proposal__requirement').prefetch_related('messages')


class MessageListCreateView(generics.ListCreateAPIView):
    serializer_class   = MessageSerializer
    permission_classes = [IsAuthenticated]

    def get_thread(self):
        try:
            thread = Thread.objects.get(pk=self.kwargs['pk'])
        except Thread.DoesNotExist:
            raise NotFound('Thread not found.')

        user = self.request.user
        if (user != thread.proposal.provider and
                user != thread.proposal.requirement.institution):
            raise PermissionDenied('You are not a participant of this thread.')
        return thread

    def get_queryset(self):
        thread = self.get_thread()
        return Message.objects.filter(thread=thread, is_deleted=False)

    def perform_create(self, serializer):
        thread  = self.get_thread()
        message = serializer.save(sender=self.request.user, thread=thread)
        MessageReadReceipt.objects.create(message=message, reader=self.request.user)