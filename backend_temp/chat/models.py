# chat/models.py
from mongoengine import Document, StringField, ListField, DateTimeField, DictField
from datetime import datetime

class ChatRoom(Document):
    room_id = StringField(required=True, unique=True)
    users = ListField(StringField(), default=[])
    participant_names = DictField()  # user_id -> name
    participant_languages = DictField()  # user_id -> language
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'chat_rooms',
    }

from mongoengine import DictField

class Message(Document):
    room_id = StringField(required=True)
    sender_id = StringField(required=True)
    text = StringField(required=True)
    translated_text = DictField()  # key = language code, value = translated string
    timestamp = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'messages',
        'ordering': ['-timestamp']
    }
