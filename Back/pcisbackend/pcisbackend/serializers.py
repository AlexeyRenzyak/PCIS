from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Parent, UserProfile

class RegisterSerializer(serializers.ModelSerializer):
    phone_number = serializers.CharField(write_only=True)
    about_me = serializers.CharField(write_only=True, required=False, allow_blank=True)
    class_field = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['password', 'phone_number', 'about_me', 'class_field']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        phone = validated_data.pop('phone_number')
        about = validated_data.pop('about_me', '')
        class_field = validated_data.pop('class_field')

        request = self.context.get('request')
        parent_name = request.data.get('parent_name')

        user = User.objects.create_user(
            username=parent_name,
            password=validated_data['password']
        )

        parent = Parent.objects.create(
            name=parent_name,
            password=validated_data['password'],
            phone_number=phone,
            about_me=about,
            class_field=class_field
        )

        UserProfile.objects.create(user=user, parent=parent)

        return user