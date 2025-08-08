# chat/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from chat.models import ChatRoom, Message
from accounts.models import User
from datetime import datetime
from chat.utils.translator import translate_text_multi

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.user = self.scope['user']
        self.user_group = f"user_{self.user.id}"
        await self.channel_layer.group_add(self.user_group, self.channel_name)

        # Add the user to a group specific to the room (to notify all participants in the room)
        self.room_group_name = f"chat_{self.room_id}"
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        
        # Join the room
        try:
            room = ChatRoom.objects.get(room_id=self.room_id)
            user_id = str(self.user.id)

            if user_id not in room.users:
                room.users.append(user_id)
                room.participant_names[user_id] = self.user.name
                room.participant_languages[user_id] = self.user.language
                room.save()

            # Notify other users that this user has joined
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "user_joined",
                    "user_id": user_id,
                    "user_name": self.user.name,
                    "user_language": self.user.language,
                }
            )

        except ChatRoom.DoesNotExist:
            await self.close()

        # Accept the WebSocket connection
        await self.accept()

    async def disconnect(self, close_code):
        user_id = str(self.user.id)
        try:
            room = ChatRoom.objects.get(room_id=self.room_id)
            if user_id in room.users:
                # Remove user and their information from the room
                room.users.remove(user_id)
                del room.participant_names[user_id]  # Remove name
                del room.participant_languages[user_id]  # Remove language
                room.save()

            # Notify other users that this user has left
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "user_left",
                    "user_id": user_id,
                }
            )
        except ChatRoom.DoesNotExist:
            pass

        await self.channel_layer.group_discard(self.user_group, self.channel_name)

        # Leave the room group
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        message_text = data.get("message")
        sender_id = str(self.user.id)

        try:
            room = ChatRoom.objects.get(room_id=self.room_id)
            sender = User.objects(id=sender_id).first()
        except (ChatRoom.DoesNotExist, User.DoesNotExist):
            return

        # Build list of unique target languages
        target_langs = set()
        user_language_map = {}
        for user_id in room.users:
            user = User.objects(id=user_id).first()
            if user:
                user_language_map[user_id] = user.language
                target_langs.add(user.language)

        # Perform translations
        translations = translate_text_multi(message_text, sender.language, target_langs)

        # Save full message with all translations
        msg = Message(
            room_id=self.room_id,
            sender_id=sender_id,
            text=message_text,
            translated_text=translations
        )
        msg.save()

        # Send personalized message to each user
        for user_id, lang in user_language_map.items():
            translated_text = translations.get(lang, message_text)
            is_own = (user_id == sender_id)

            await self.channel_layer.group_send(
                f"user_{user_id}",
                {
                    "type": "chat_message",
                    "message_id": str(msg.id),
                    "sender_id": sender_id,
                    "sender_name": sender.name,
                    "original_text": message_text,
                    "translated_text": translated_text,
                    "timestamp": str(msg.timestamp),
                    "isOwn": is_own,
                }
            )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            **event,
            "type": "chat_message"
        }))

    async def user_joined(self, event):
        await self.send(text_data=json.dumps({
            **event,
            "type": "user_joined"
        }))

    async def user_left(self, event):
        await self.send(text_data=json.dumps({
            **event,
            "type": "user_left"
        }))