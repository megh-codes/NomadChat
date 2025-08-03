# accounts/authentication.py
import jwt
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from django.conf import settings
from accounts.models import User


#from rest_framework_simplejwt.authentication import JWTAuthentication





class MongoJWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return None

        token = auth_header.split(' ')[1]

        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed("Token has expired")
        except jwt.InvalidTokenError:
            raise AuthenticationFailed("Invalid token")

        user_id = payload.get('user_id')  # or 'id', depending on how you encode it

        if not user_id:
            raise AuthenticationFailed("Invalid payload")

        user = User.objects(id=user_id).first()
        if not user:
            raise AuthenticationFailed("User not found")

        return (user, None)






# class StringIdJWTAuthentication(JWTAuthentication):
#     def get_user(self, validated_token):
#         user_id = validated_token[self.user_id_claim]

#         # user_id is string in your case, so no int conversion needed
#         user = self.user_model.objects(id=user_id).first()
#         if user is None:
#             raise AuthenticationFailed('User not found', code='user_not_found')

#         return user