import uuid
from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class Rating(models.Model):
    id       = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    proposal = models.OneToOneField(
        'proposals.Proposal', on_delete=models.CASCADE, related_name='rating')
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='given_ratings', limit_choices_to={'role': 'institution'})
    score    = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment  = models.TextField(blank=True)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ratings'
        ordering = ['-created_at']

    def __str__(self):
        return f'Rating {self.score} by {self.reviewer.full_name}'


class RatingResponse(models.Model):
    id        = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    rating    = models.OneToOneField(
        Rating, on_delete=models.CASCADE, related_name='response')
    responder = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='rating_responses', limit_choices_to={'role': 'provider'})
    body      = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'rating_responses'
        ordering = ['created_at']

    def __str__(self):
        return f'Response by {self.responder.full_name}'