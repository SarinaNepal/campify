from django.urls import path
from .views import ThreadListView, MessageListCreateView

urlpatterns = [
    path('threads/', ThreadListView.as_view()),
    path('threads/<uuid:pk>/messages/', MessageListCreateView.as_view()),
]