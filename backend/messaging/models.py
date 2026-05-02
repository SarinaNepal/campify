import uuid
from django.db import models
from django.conf import settings


class Thread(models.Model):
    id       = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    proposal = models.OneToOneField(
        'proposals.Proposal', on_delete=models.CASCADE, related_name='thread')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'threads'

    def __str__(self):
        return f'Thread {self.id}'


class Message(models.Model):
    id         = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    thread     = models.ForeignKey(Thread, on_delete=models.CASCADE, related_name='messages')
    sender     = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    body       = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    is_deleted = models.BooleanField(default=False)

    class Meta:
        db_table = 'messages'
        ordering = ['created_at']

    def __str__(self):
        return f'Message from {self.sender.full_name} in Thread {self.thread.id}'


class MessageReadReceipt(models.Model):
    message = models.ForeignKey(
        Message, on_delete=models.CASCADE, related_name='read_receipts')
    reader  = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='read_receipts')
    read_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'message_read_receipts'
        unique_together = ['message', 'reader']

    def __str__(self):
        return f'{self.message.id} read by {self.reader.full_name}'