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














































































'''

class StartChatView(APIView):
    authentication_classes = [MongoJWTAuthentication]
    permission_classes = [IsAuthenticated]
    #authentication_classes = [JWTAuthentication]


    def post(self, request):
        serializer = StartChatSerializer(data=request.data)
        if serializer.is_valid():
            current_user_id = request.user.id
            #current_user_id = request.data.get('user_id')  # ✅ Only if you trust the frontend

            target_user_id = serializer.validated_data['target_user_id']

            if current_user_id == target_user_id:
                return Response({"error": "Cannot chat with yourself."}, status=400)

            # Check if other user exists
            if not User.objects(id=target_user_id).first():
                return Response({"error": "User not found."}, status=404)

            # Consistent ordering to avoid duplicates
            uid_pair = sorted([current_user_id, target_user_id])
            room_key = f"{uid_pair[0]}_{uid_pair[1]}"
            room_hash = hashlib.sha256(room_key.encode()).hexdigest()[:12]

            # Check if room exists
            room = ChatRoom.objects(
                user1_id=uid_pair[0],
                user2_id=uid_pair[1]
            ).first()

            if not room:
                room = ChatRoom(
                    user1_id=uid_pair[0],
                    user2_id=uid_pair[1],
                    room_id=room_hash
                )
                room.save()

            return Response({"room_id": room.room_id}, status=200)

        return Response(serializer.errors, status=400)
'''