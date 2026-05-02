from rest_framework import serializers
from .models import Proposal, ProposalFile, ProposalStatusLog


class ProposalSerializer(serializers.ModelSerializer):
    provider_name = serializers.CharField(
        source='provider.full_name', read_only=True)
    requirement_title = serializers.CharField(
        source='requirement.title', read_only=True)

    class Meta:
        model  = Proposal
        fields = [
            'id', 'requirement', 'requirement_title',
            'provider', 'provider_name',
            'cover_letter', 'curriculum',
            'price', 'currency', 'duration_days',
            'status', 'submitted_at', 'updated_at',
        ]
        read_only_fields = ['id', 'provider', 'status', 'submitted_at', 'updated_at']

    def validate(self, attrs):
        request = self.context['request']
        requirement = attrs.get('requirement')

        # requirement must be open
        if requirement and requirement.status != 'open':
            raise serializers.ValidationError(
                'This requirement is not open for proposals.')

        # one proposal per provider per requirement
        if Proposal.objects.filter(
                requirement=requirement,
                provider=request.user).exists():
            raise serializers.ValidationError(
                'You have already submitted a proposal for this requirement.')

        return attrs


class ProposalStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Proposal.Status.choices)
    note   = serializers.CharField(required=False, allow_blank=True)

    def validate_status(self, value):
        instance = self.context.get('instance')
        if not instance:
            return value

        current = instance.status
        S = Proposal.Status

        allowed = {
            S.SUBMITTED:   [S.SHORTLISTED, S.REJECTED, S.WITHDRAWN],
            S.SHORTLISTED: [S.ACCEPTED, S.REJECTED, S.WITHDRAWN],
            S.ACCEPTED:    [],
            S.REJECTED:    [],
            S.WITHDRAWN:   [],
        }

        if value not in allowed.get(current, []):
            raise serializers.ValidationError(
                f'Cannot move from "{current}" to "{value}".')
        return value