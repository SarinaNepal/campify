from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import User, InstitutionProfile, ProviderProfile


class RegisterSerializer(serializers.ModelSerializer):
    password1 = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'full_name', 'phone', 'role', 'password1', 'password2']

    def validate_role(self, value):
        if value not in ['institution', 'provider']:
            raise serializers.ValidationError('Role must be institution or provider.')
        return value

    def validate(self, attrs):
        if attrs['password1'] != attrs['password2']:
            raise serializers.ValidationError({'password1': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password1')
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        if user.role == 'institution':
            InstitutionProfile.objects.create(user=user)
        elif user.role == 'provider':
            ProviderProfile.objects.create(user=user)

        return user


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'email', 'full_name', 'phone', 'bio',
            'profile_picture', 'is_active', 'is_staff',
            'created_at', 'role', 'updated_at'
        ]
        read_only_fields = ['is_active', 'is_staff', 'created_at', 'updated_at']