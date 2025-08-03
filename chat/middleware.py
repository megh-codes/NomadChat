import jwt
from channels.db import database_sync_to_async
from channels.middleware import BaseMiddleware
from django.conf import settings
from accounts.models import User
from rest_framework.exceptions import AuthenticationFailed
from urllib.parse import parse_qs
from channels.exceptions import DenyConnection  # Add this to reject connections
import logging

# Set up logging for debugging
logger = logging.getLogger(__name__)

class WebSocketJWTAuthenticationMiddleware(BaseMiddleware):
    def __init__(self, inner):
        super().__init__(inner)

    async def authenticate(self, scope):
        token = None
        query_string = scope.get('query_string', b'').decode()

        # Check headers for the 'Authorization' token
        if 'Authorization' in dict(scope.get('headers', [])):
            for header in scope['headers']:
                if header[0] == b'authorization':
                    token = header[1].decode().split(' ')[1]
                    break

        # Look for token in query string if not found in headers
        if not token and query_string:
            parsed_query = parse_qs(query_string)
            token = parsed_query.get('token', [None])[0]

        if token:
            # Decode and validate the JWT token
            try:
                payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
                user_id = payload.get('user_id')  # Assuming payload contains 'user_id'
                
                if not user_id:
                    raise AuthenticationFailed("Invalid payload: No user_id")

                # Fetch user asynchronously
                user = await database_sync_to_async(User.objects.get)(id=user_id)
                if not user:
                    raise AuthenticationFailed("User not found")
                
                return user
            except jwt.ExpiredSignatureError:
                logger.error("Token has expired")
                raise AuthenticationFailed("Token has expired")
            except jwt.InvalidTokenError:
                logger.error("Invalid token")
                raise AuthenticationFailed("Invalid token")
        else:
            logger.error("No token provided")
        return None

    async def __call__(self, scope, receive, send):
        # Authenticate the user
        user = await self.authenticate(scope)

        if user:
            scope['user'] = user
        else:
            scope['user'] = None
            # Reject the connection if no valid user
            raise DenyConnection("Authentication failed")

        # Proceed to the next layer in the middleware stack
        await super().__call__(scope, receive, send)

# Add this middleware to your Channels routing
from channels.routing import ProtocolTypeRouter, URLRouter
from django.urls import path
from chat import consumers

application = ProtocolTypeRouter({
    "websocket": WebSocketJWTAuthenticationMiddleware(
        URLRouter([
            path("ws/chat/<room_id>/", consumers.ChatConsumer.as_asgi()),
        ])
    ),
})
