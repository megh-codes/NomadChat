# chat/views.py
import uuid
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from chat.models import ChatRoom
from chat.serializers import JoinChatRoomSerializer #StartChatSerializer
from accounts.models import User  # Assuming User model has unique_id
import hashlib
from accounts.authentication import MongoJWTAuthentication

class CreateRoomView(APIView):
    authentication_classes = [MongoJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        user_id = str(user.id)

        room_id = str(uuid.uuid4())[:8].upper()
        chat_room = ChatRoom(
            room_id=room_id,
            users=[user_id],
            participant_names={user_id: user.name},
            participant_languages={user_id: user.language}
        )
        chat_room.save()

        return Response({
            "id": room_id,
            "participants": [user_id],
            "participantNames": chat_room.participant_names,
            "participantLanguages": chat_room.participant_languages,
        })

class JoinRoomView(APIView):
    authentication_classes = [MongoJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = JoinChatRoomSerializer(data=request.data)
        if serializer.is_valid():
            room_id = serializer.validated_data['room_id']
            user = request.user
            user_id = str(user.id)

            try:
                chat_room = ChatRoom.objects.get(room_id=room_id)

                if user_id not in chat_room.users:
                    chat_room.users.append(user_id)
                    chat_room.participant_names[user_id] = user.name
                    chat_room.participant_languages[user_id] = user.language
                    chat_room.save()

                return Response({
                    "id": room_id,
                    "participants": chat_room.users,
                    "participantNames": chat_room.participant_names,
                    "participantLanguages": chat_room.participant_languages,
                })
            except ChatRoom.DoesNotExist:
                return Response({"error": "Room not found"}, status=404)

        return Response(serializer.errors, status=400)
