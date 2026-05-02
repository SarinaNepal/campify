import uuid
from django.db import models
from django.conf import settings
from requirements.models import Requirement


class Proposal(models.Model):

    class Status(models.TextChoices):
        SUBMITTED   = 'submitted',   'Submitted'
        SHORTLISTED = 'shortlisted', 'Shortlisted'
        ACCEPTED    = 'accepted',    'Accepted'
        REJECTED    = 'rejected',    'Rejected'
        WITHDRAWN   = 'withdrawn',   'Withdrawn'

    id            = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    requirement   = models.ForeignKey(
        Requirement, on_delete=models.CASCADE, related_name='proposals')
    provider      = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='proposals', limit_choices_to={'role': 'provider'})
    cover_letter  = models.FileField(upload_to='proposals/cover_letters/')
    curriculum    = models.FileField(upload_to='proposals/curriculums/')
    price         = models.DecimalField(max_digits=10, decimal_places=2)
    currency      = models.CharField(max_length=5, default='NPR')
    duration_days = models.PositiveIntegerField()
    status        = models.CharField(
        max_length=20, choices=Status.choices, default=Status.SUBMITTED)
    submitted_at  = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'proposals'
        ordering = ['-submitted_at']
        unique_together = ['requirement', 'provider']

    def __str__(self):
        return f'Proposal by {self.provider.full_name} for {self.requirement.title}'


class ProposalFile(models.Model):
    proposal    = models.ForeignKey(
        Proposal, on_delete=models.CASCADE, related_name='files')
    file        = models.FileField(upload_to='proposal_files/%Y/%m/')
    name        = models.CharField(max_length=200)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'proposal_files'

    def __str__(self):
        return self.name


class ProposalStatusLog(models.Model):
    proposal   = models.ForeignKey(
        Proposal, on_delete=models.CASCADE, related_name='status_logs')
    old_status = models.CharField(max_length=20)
    new_status = models.CharField(max_length=20)
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    note       = models.TextField(blank=True)
    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'proposal_status_logs'
        ordering = ['-changed_at']

    def __str__(self):
        return f'{self.old_status} → {self.new_status}'