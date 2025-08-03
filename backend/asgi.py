"""
ASGI config for backend project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/5.2/howto/deployment/asgi/
"""


# asgi.py
import os
import django
from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application
from chat.routing import websocket_urlpatterns
from chat.middleware import WebSocketJWTAuthenticationMiddleware  # Import your middleware

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")

django.setup()

application = ProtocolTypeRouter({
    "http": get_asgi_application(),  # For regular HTTP handling
    "websocket": WebSocketJWTAuthenticationMiddleware(  # WebSocket handling
        URLRouter(websocket_urlpatterns)
    ),
})





























'''
import os
import django
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from django.core.asgi import get_asgi_application
from chat.routing import websocket_urlpatterns


os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

django.setup()

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter(websocket_urlpatterns)
    ),
})
'''