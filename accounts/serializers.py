from rest_framework import serializers
from .models import User
from django.contrib.auth.hashers import make_password, check_password
from mongoengine.errors import NotUniqueError, ValidationError as MongoValidationError

class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def create(self, validated_data):
        try:
            user = User(
                name=validated_data['name'],
                email=validated_data['email'],
                password=make_password(validated_data['password']),
            )
            user.save()
            return user
        except NotUniqueError:
            raise serializers.ValidationError("Email or unique ID already exists.")
        except MongoValidationError as e:
            raise serializers.ValidationError(str(e))

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = User.objects(email=data['email']).first()
        if user and check_password(data['password'], user.password):
            return user
        raise serializers.ValidationError("Invalid credentials.")

class LanguageSerializer(serializers.Serializer):
    language = serializers.CharField(max_length=10)

    def update(self, instance, validated_data):
        instance.language = validated_data.get("language", instance.language)
        instance.save()
        return instance
