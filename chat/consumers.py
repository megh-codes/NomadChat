# chat/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from chat.models import ChatRoom, Message
from accounts.models import User
from datetime import datetime
# from chat.utils.translator import translate_text  # Replace with real function

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.user = self.scope['user']
        self.user_group = f"user_{self.user.id}"

        await self.channel_layer.group_add(self.user_group, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.user_group, self.channel_name)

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
        translations = {}
        for lang in target_langs:
            # translations[lang] = translate_text(message_text, sender.language, lang)
            translations[lang] = message_text if sender.language == lang else f"{message_text} ({lang})"  # Placeholder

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






























'''import json
from channels.generic.websocket import AsyncWebsocketConsumer
from chat.models import Message, ChatRoom
from accounts.models import User
#from chat.utils.translator import translate_text

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f"chat_{self.room_id}"
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        text = data['text']
        sender_id = data['sender_id']

        sender = User.objects(id=sender_id).first()
        room = ChatRoom.objects(room_id=self.room_id).first()
        if not sender or not room:
            return

        # Get recipient
        recipient_id = room.user2_id if sender_id == room.user1_id else room.user1_id
        recipient = User.objects(id=recipient_id).first()

        # Translate
        translated = ''#translate_text(text, sender.language, recipient.language)

        # Save
        msg = Message(
            room_id=self.room_id,
            sender_id=sender_id,
            text=text,
            translated_text=translated
        )
        msg.save()

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'text': text,
                'translated_text': translated,
                'sender_id': sender_id
            }
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event))
'''