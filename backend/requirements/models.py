from django.db import models

# Create your models here.
import uuid
from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from django.utils import timezone


class SkillTag(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=80, unique=True)

    class Meta:
        db_table = 'skill_tags'
        ordering = ['name']

    def __str__(self):
        return self.name


class Requirement(models.Model):

    class Status(models.TextChoices):
        DRAFT     = 'draft',     'Draft'
        OPEN      = 'open',      'Open'
        REVIEWING = 'reviewing', 'Reviewing Proposals'
        CLOSED    = 'closed',    'Closed'
        CANCELLED = 'cancelled', 'Cancelled'

    class DeliveryMode(models.TextChoices):
        ONSITE = 'onsite', 'On-site'
        ONLINE = 'online', 'Online'
        HYBRID = 'hybrid', 'Hybrid'

    id            = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    institution   = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='requirements',
        limit_choices_to={'role': 'institution'}
    )
    title         = models.CharField(max_length=300)
    description   = models.TextField()
    skills        = models.ManyToManyField(
        SkillTag, related_name='requirements', blank=True)
    delivery_mode = models.CharField(
        max_length=20, choices=DeliveryMode.choices, default=DeliveryMode.ONSITE)
    location      = models.CharField(max_length=200, blank=True)
    duration_days = models.PositiveIntegerField(help_text='Total training days')
    student_count = models.PositiveIntegerField(help_text='Number of participants')
    budget_min    = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True)
    budget_max    = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True)
    currency      = models.CharField(max_length=5, default='NPR')
    start_date    = models.DateField(null=True, blank=True)
    deadline      = models.DateField(help_text='Last date to submit proposals')
    status        = models.CharField(
        max_length=20, choices=Status.choices, default=Status.DRAFT)
    created_at    = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'requirements'
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    def clean(self):
        if self.budget_min and self.budget_max:
            if self.budget_min > self.budget_max:
                raise ValidationError(
                    {'budget_min': 'Minimum budget cannot exceed maximum.'})
        if self.start_date and self.deadline:
            if self.deadline >= self.start_date:
                raise ValidationError(
                    {'deadline': 'Proposal deadline must be before training start date.'})

    @property
    def is_accepting_proposals(self):
        return (
            self.status == self.Status.OPEN and
            self.deadline >= timezone.now().date()
        )


class RequirementFile(models.Model):
    requirement = models.ForeignKey(
        Requirement, on_delete=models.CASCADE, related_name='files')
    file        = models.FileField(upload_to='requirement_files/%Y/%m/')
    name        = models.CharField(max_length=200)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'requirement_files'

    def __str__(self):
        return f'{self.name} — {self.requirement.title}'