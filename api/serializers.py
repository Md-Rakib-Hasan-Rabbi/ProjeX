# In api/serializers.py

from rest_framework import serializers
from django.contrib.auth.models import User  # <-- MAKE SURE THIS IMPORT IS HERE
from .models import Project, Member, Task, ChatMessage, MemberRating

# User Serializer
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email')

# Register Serializer
class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'first_name', 'last_name')
        extra_kwargs = {
            'password': {'write_only': True},
            'username': {
                'error_messages': {
                    'unique': 'A user with that username already exists. Please choose a different username.'
                }
            }
        }

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("A user with that username already exists. Please choose a different username.")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', '')
        )
        return user


# Project Serializers
class ProjectSerializer(serializers.ModelSerializer):
    created_by = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Project
        fields = ['id', 'name', 'project_type', 'created_by', 'created_at', 'start_date', 'end_date']

# Member Serializers
class AddMemberSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    role = serializers.ChoiceField(choices=['Admin', 'Developer', 'Designer', 'Member'], default='Member')

class MemberSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    avg_rating = serializers.FloatField(read_only=True)
    ratings_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Member
        fields = ['id', 'user', 'role', 'avg_rating', 'ratings_count']

# Task Serializer
class TaskSerializer(serializers.ModelSerializer):
    project_name = serializers.CharField(source='project.name', read_only=True)
    assignees = serializers.SlugRelatedField(
        many=True,
        slug_field='username',
        queryset=User.objects.all() # This line needs the 'User' model
    )
    completed_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Task
        # Add 'description' and 'priority' to the fields list
        fields = ['id', 'title', 'project_name', 'description', 'status', 'priority', 'assignees', 'start_date', 'due_date', 'completed_at']

    def update(self, instance, validated_data):
        # Detect status transition to Done
        new_status = validated_data.get('status', instance.status)
        if instance.status != 'Done' and new_status == 'Done' and instance.completed_at is None:
            from django.utils import timezone
            instance.completed_at = timezone.now()
        # If reverting out of Done, clear completed_at (optional behavior)
        if instance.status == 'Done' and new_status != 'Done':
            instance.completed_at = None
        return super().update(instance, validated_data)

    def create(self, validated_data):
        # completed_at should only be set when status is Done on creation
        assignees = validated_data.pop('assignees', [])
        task = Task.objects.create(**validated_data)
        if validated_data.get('status') == 'Done' and task.completed_at is None:
            from django.utils import timezone
            task.completed_at = timezone.now()
            task.save(update_fields=['completed_at'])
        task.assignees.set(assignees)
        return task

# Project Detail Serializer (with nested serializers)
class ProjectDetailSerializer(serializers.ModelSerializer):
    created_by = serializers.StringRelatedField(read_only=True)
    members = MemberSerializer(many=True, read_only=True)
    tasks = TaskSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = ['id', 'name', 'project_type', 'created_by', 'created_at', 'start_date', 'end_date', 'members', 'tasks']


# Chat Message Serializers
class ChatMessageSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)

    class Meta:
        model = ChatMessage
        fields = ['id', 'project', 'user_id', 'username', 'message', 'created_at']
        read_only_fields = ['id', 'user_id', 'username', 'created_at']


class MemberRatingSerializer(serializers.ModelSerializer):
    rater_username = serializers.CharField(source='rater.username', read_only=True)

    class Meta:
        model = MemberRating
        fields = ['id', 'member', 'project', 'rater', 'rater_username', 'score', 'comment', 'created_at']
        read_only_fields = ['id', 'rater', 'rater_username', 'created_at', 'project', 'member']

    def validate_score(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError('Score must be between 1 and 5.')
        return value