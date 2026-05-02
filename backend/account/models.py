from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin


class UserManager(BaseUserManager):
    def create_user(self, email, full_name, phone, role, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        if not full_name:
            raise ValueError("Full name is required")
        if not phone:
            raise ValueError("Phone is required")
        if not role:
            raise ValueError("Role is required")

        email = self.normalize_email(email)
        user = self.model(email=email, full_name=full_name, phone=phone, role=role, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, full_name, phone, role, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        return self.create_user(email, full_name, phone, role, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):

    USER_TYPE_CHOICES = [
        ('institution', 'Institution'),
        ('provider', 'Provider'),
    ]

    email             = models.EmailField(unique=True)
    full_name         = models.CharField(max_length=300)
    phone             = models.CharField(max_length=10)
    bio               = models.TextField(blank=True, null=True)
    profile_picture   = models.ImageField(null=True, blank=True)
    is_active         = models.BooleanField(default=True)
    is_staff          = models.BooleanField(default=False)
    is_email_verified = models.BooleanField(default=False)
    created_at        = models.DateTimeField(auto_now_add=True)
    updated_at        = models.DateTimeField(auto_now=True)
    role              = models.CharField(max_length=15, choices=USER_TYPE_CHOICES)

    objects = UserManager()

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['full_name', 'phone', 'role']

    def __str__(self):
        return self.email

    @property
    def is_institution(self):
        return self.role == 'institution'

    @property
    def is_provider(self):
        return self.role == 'provider'


class InstitutionProfile(models.Model):
    user             = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name='institution_profile')
    org_name         = models.CharField(max_length=200, blank=True)
    institution_type = models.CharField(max_length=30, blank=True)
    website          = models.URLField(blank=True)
    address          = models.CharField(max_length=300, blank=True)
    city             = models.CharField(max_length=100, blank=True)
    bio              = models.TextField(blank=True)
    is_verified      = models.BooleanField(default=False)
    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.org_name or self.user.email


class ProviderProfile(models.Model):
    user          = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name='provider_profile')
    headline      = models.CharField(max_length=300, blank=True)
    city          = models.CharField(max_length=100, blank=True)
    linkedin_url  = models.URLField(blank=True)
    portfolio_url = models.URLField(blank=True)
    years_exp     = models.PositiveSmallIntegerField(default=0)
    is_available  = models.BooleanField(default=True)
    is_verified   = models.BooleanField(default=False)
    created_at    = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.user.full_name or self.user.email