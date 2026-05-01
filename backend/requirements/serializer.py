from django.utils import timezone
from rest_framework import serializers

from .models import Requirement, RequirementFile, SkillTag


class SkillTagSerializer(serializers.ModelSerializer):
    class Meta:
        model  = SkillTag
        fields = ['id', 'name', 'slug']


class RequirementFileSerializer(serializers.ModelSerializer):
    class Meta:
        model  = RequirementFile
        fields = ['id', 'name', 'file', 'uploaded_at']
        read_only_fields = ['uploaded_at']


class RequirementSerializer(serializers.ModelSerializer):
    # Read — show nested skill objects
    skills = SkillTagSerializer(many=True, read_only=True)
    # Write — accept list of skill IDs
    skill_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=SkillTag.objects.all(),
        write_only=True,
        source='skills',
        required=False
    )

    files = RequirementFileSerializer(many=True, read_only=True)

    # Show institution name on read
    institution_name = serializers.CharField(
        source='institution.institution_profile.org_name',
        read_only=True
    )
    is_accepting_proposals = serializers.BooleanField(read_only=True)

    class Meta:
        model  = Requirement
        fields = [
            'id', 'title', 'description',
            'institution_name',
            'skills', 'skill_ids',
            'delivery_mode', 'location',
            'duration_days', 'student_count',
            'budget_min', 'budget_max', 'currency',
            'start_date', 'deadline',
            'status', 'is_accepting_proposals',
            'files',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'institution_name', 'created_at', 'updated_at']

    def validate_deadline(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError(
                'Deadline cannot be in the past.')
        return value

    def validate(self, attrs):
        budget_min = attrs.get('budget_min')
        budget_max = attrs.get('budget_max')
        if budget_min and budget_max and budget_min > budget_max:
            raise serializers.ValidationError(
                {'budget_min': 'Minimum budget cannot exceed maximum.'})

        start_date = attrs.get('start_date')
        deadline   = attrs.get('deadline')
        if start_date and deadline and deadline >= start_date:
            raise serializers.ValidationError(
                {'deadline': 'Deadline must be before training start date.'})
        return attrs


class RequirementStatusSerializer(serializers.Serializer):
    """Used only for the /status/ action endpoint."""
    status = serializers.ChoiceField(choices=Requirement.Status.choices)

    def validate_status(self, value):
        instance = self.context.get('instance')
        if not instance:
            return value

        current = instance.status
        S = Requirement.Status

        # Define allowed transitions
        allowed = {
            S.DRAFT:     [S.OPEN, S.CANCELLED],
            S.OPEN:      [S.REVIEWING, S.CANCELLED],
            S.REVIEWING: [S.CLOSED, S.OPEN],
            S.CLOSED:    [],
            S.CANCELLED: [],
        }

        if value not in allowed.get(current, []):
            raise serializers.ValidationError(
                f'Cannot move from "{current}" to "{value}".')
        return value