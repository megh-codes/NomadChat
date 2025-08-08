# chat/serializers.py
from rest_framework import serializers

class JoinChatRoomSerializer(serializers.Serializer):
    room_id = serializers.CharField()
