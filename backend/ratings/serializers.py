from rest_framework import serializers
from .models import Rating, RatingResponse


class RatingResponseSerializer(serializers.ModelSerializer):
    responder_name = serializers.CharField(
        source='responder.full_name', read_only=True)

    class Meta:
        model  = RatingResponse
        fields = ['id', 'rating', 'responder', 'responder_name', 'body', 'created_at']
        read_only_fields = ['id', 'responder', 'responder_name', 'created_at']


class RatingSerializer(serializers.ModelSerializer):
    reviewer_name  = serializers.CharField(
        source='reviewer.full_name', read_only=True)
    proposal_title = serializers.CharField(
        source='proposal.requirement.title', read_only=True)
    response       = RatingResponseSerializer(read_only=True)

    class Meta:
        model  = Rating
        fields = ['id', 'proposal', 'proposal_title', 'reviewer', 'reviewer_name',
                  'score', 'comment', 'is_public', 'created_at', 'response']
        read_only_fields = ['id', 'reviewer', 'reviewer_name', 'created_at']

    def validate_score(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError('Score must be between 1 and 5.')
        return value

    def validate(self, attrs):
        proposal = attrs.get('proposal')
        request  = self.context['request']

        if proposal.status != 'accepted':
            raise serializers.ValidationError(
                'You can only rate an accepted proposal.')

        if proposal.requirement.institution != request.user:
            raise serializers.ValidationError(
                'You can only rate proposals for your own requirements.')

        return attrs