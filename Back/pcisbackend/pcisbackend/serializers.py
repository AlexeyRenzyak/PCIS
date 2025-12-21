from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from .models import Parent, UserProfile, Event, Schedule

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
            password=user.password,
            phone_number=phone,
            about_me=about,
            class_field=class_field
        )

        UserProfile.objects.create(user=user, parent=parent)

        return user

class EventMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ['id', 'date_and_time', 'length', 'name']

class ScheduleWeekSerializer(serializers.ModelSerializer):
    event = EventMiniSerializer()

    class Meta:
        model = Schedule
        fields = ['id', 'date', 'class_field', 'event']

class EventDetailSerializer(serializers.ModelSerializer):
    organizer_name = serializers.SerializerMethodField()
    voting_id = serializers.SerializerMethodField()
    fundrising_id = serializers.SerializerMethodField()

    def get_voting_id(self, obj):
        return obj.voting_id

    def get_fundrising_id(self, obj):
        return obj.fundrising_id

    voting_is_unanimous = serializers.SerializerMethodField()
    voting_comment = serializers.SerializerMethodField()

    fundrising_goal = serializers.SerializerMethodField()
    fundrising_comment = serializers.SerializerMethodField()

    def get_voting_is_unanimous(self, obj):
        if obj.voting_id and obj.voting:
            return bool(obj.voting.is_unanimous)
        return False

    def get_voting_comment(self, obj):
        if obj.voting_id and obj.voting:
            return obj.voting.comment
        return ""

    def get_fundrising_goal(self, obj):
        if obj.fundrising_id and obj.fundrising:
            return obj.fundrising.goal
        return None

    def get_fundrising_comment(self, obj):
        if obj.fundrising_id and obj.fundrising:
            return obj.fundrising.comment
        return ""


    class Meta:
        model = Event
        fields = [
            'id', 'name', 'type', 'description', 'agenda',
            'date_and_time', 'length', 'status',
            'organizer_name', 'voting_id', 'fundrising_id', 'voting_is_unanimous', 'voting_comment',
            'fundrising_goal', 'fundrising_comment'

        ]

    def get_organizer_name(self, obj):
        if obj.organizer and obj.organizer.name:
            return obj.organizer.name
        return ""