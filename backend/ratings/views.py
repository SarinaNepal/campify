from rest_framework import generics, status
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from account.permission import IsInstitution, IsProvider, IsEmailVerified
from .models import Rating, RatingResponse
from .permissions import IsRatingProvider
from .serializers import RatingSerializer, RatingResponseSerializer


class RatingCreateView(generics.CreateAPIView):
    serializer_class   = RatingSerializer
    permission_classes = [IsEmailVerified, IsInstitution]

    def perform_create(self, serializer):
        serializer.save(reviewer=self.request.user)


class RatingDetailView(generics.RetrieveAPIView):
    serializer_class   = RatingSerializer
    permission_classes = [AllowAny]
    queryset           = Rating.objects.filter(is_public=True)


class RatingResponseView(APIView):
    permission_classes = [IsEmailVerified, IsProvider]

    def get_object(self, pk):
        try:
            return Rating.objects.get(pk=pk)
        except Rating.DoesNotExist:
            raise NotFound('Rating not found.')

    def post(self, request, pk):
        rating = self.get_object(pk)

        if rating.proposal.provider != request.user:
            raise PermissionDenied('You can only respond to ratings on your own proposals.')

        if hasattr(rating, 'response'):
            return Response(
                {'error': 'You have already responded to this rating.'},
                status=status.HTTP_400_BAD_REQUEST)

        serializer = RatingResponseSerializer(
            data=request.data,
            context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save(responder=request.user, rating=rating)
        return Response(serializer.data, status=status.HTTP_201_CREATED)