from django.urls import path
from .views import ProposalListCreateView, ProposalDetailView, ProposalStatusView

urlpatterns = [
    path('proposals/', ProposalListCreateView.as_view()),
    path('proposals/<uuid:pk>/', ProposalDetailView.as_view()),
    path('proposals/<uuid:pk>/<str:action>/', ProposalStatusView.as_view()),
]