from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .serializers import RegisterSerializer
from django.contrib.auth.models import User
from .models import UserProfile

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        profile = UserProfile.objects.filter(user=user).select_related('parent').first()
        if profile and profile.parent:
            return Response({
                "username": user.username,
                "phone_number": profile.parent.phone_number,
                "class": profile.parent.class_field,
                "about_me": profile.parent.about_me
            })
        return Response({"username": user.username, "detail": "No parent linked"})