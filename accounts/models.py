# accounts/models.py
import random
import uuid
from mongoengine import Document, EmailField, StringField, UUIDField
from mongoengine.errors import NotUniqueError

# Human-friendly characters: no 0/O, 1/I/l
HUMAN_FRIENDLY_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

def generate_unique_id(length=6, max_attempts=5):
    from accounts.models import User  # Prevent circular import if needed

    for _ in range(max_attempts):
        candidate = ''.join(random.choices(HUMAN_FRIENDLY_CHARS, k=length))
        if not User.objects(unique_id=candidate).first():
            return candidate
    raise ValueError("Failed to generate a unique ID after several attempts")

class User(Document):
    meta = {'collection': 'users'}

    id = UUIDField(primary_key=True, default=uuid.uuid4)
    unique_id = StringField(required=True, unique=True, default=lambda: generate_unique_id(length=6))
    name = StringField(required=True)
    email = EmailField(required=True, unique=True)
    password = StringField(required=True)
    language = StringField(default='en')


    @property
    def is_authenticated(self):
        return True

    @property
    def is_anonymous(self):
        return False


    @property
    def is_staff(self):
        return self.role == "admin"  # Adjust as needed

    @property
    def is_superuser(self):
        return self.role == "admin"  # Adjust as needed
