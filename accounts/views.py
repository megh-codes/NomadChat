# accounts/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer, LoginSerializer, LanguageSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated
#from rest_framework_simplejwt.authentication import JWTAuthentication
from accounts.models import User
from .authentication import MongoJWTAuthentication




# def get_tokens_for_user(user):
#     refresh = RefreshToken.for_user(user)
#     return {
#         'refresh': str(refresh),
#         'access': str(refresh.access_token),
#         'user_id': str(user.id),
#         'email': user.email,
#     }


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        "user": {
            "id": str(user.id),
            "email": user.email,
            "name": user.name,
            # "unique_id": user.unique_id,
            "language": user.language,
        },
        "token": str(refresh.access_token),
    }

class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tokens = get_tokens_for_user(user)
            return Response(tokens, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data
            tokens = get_tokens_for_user(user)
            return Response(tokens, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LanguageView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [MongoJWTAuthentication]


    def get(self, request):
        user = User.objects(id=request.user.id).first()
        return Response({"language": user.language})

    def post(self, request):
        user = User.objects(id=request.user.id).first()
        serializer = LanguageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.update(user, serializer.validated_data)
            return Response({"message": "Language updated successfully."})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)