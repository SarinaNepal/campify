from django.urls import path
from .views import RatingCreateView, RatingDetailView, RatingResponseView

urlpatterns = [
    path('ratings/',              RatingCreateView.as_view()),
    path('ratings/<uuid:pk>/',    RatingDetailView.as_view()),
    path('ratings/<uuid:pk>/response/', RatingResponseView.as_view()),
]