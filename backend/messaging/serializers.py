from rest_framework import serializers
from .models import Thread, Message


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)

    class Meta:
        model  = Message
        fields = ['id', 'thread', 'sender', 'sender_name',
                  'body', 'created_at', 'is_deleted']
        read_only_fields = ['id', 'thread', 'sender', 'sender_name',
                            'created_at', 'is_deleted']


class ThreadSerializer(serializers.ModelSerializer):
    messages      = MessageSerializer(many=True, read_only=True)
    proposal_title = serializers.CharField(
        source='proposal.requirement.title', read_only=True)

    class Meta:
        model  = Thread
        fields = ['id', 'proposal', 'proposal_title', 'created_at', 'messages']
        read_only_fields = ['id', 'created_at']