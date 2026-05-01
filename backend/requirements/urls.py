from django.urls import path
from .views import (
    RequirementDetailView,
    RequirementFileUploadView,
    RequirementListCreateView,
    RequirementStatusView,
    SkillTagListView,
)

urlpatterns = [
    path('skills/',                                SkillTagListView.as_view()),
    path('requirements/',                          RequirementListCreateView.as_view()),
    path('requirements/<uuid:pk>/',                RequirementDetailView.as_view()),
    path('requirements/<uuid:pk>/status/',         RequirementStatusView.as_view()),
    path('requirements/<uuid:pk>/files/',          RequirementFileUploadView.as_view()),
    path('requirements/<uuid:pk>/files/<int:file_id>/', RequirementFileUploadView.as_view()),
]
