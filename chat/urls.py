# chat/urls.py
from django.urls import path
from chat.views import CreateRoomView, JoinRoomView

urlpatterns = [
    path('create-room/', CreateRoomView.as_view(), name='create_room'),
    path('join-room/', JoinRoomView.as_view(), name='join_room'),
]
