from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import (
    UserProfile, Subject, Quiz, Question, QuestionOption,
    SubjectMastery, QuizResult, LearningRecommendation
)

# ----------------- Auth & Profile Serializers -----------------

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            'handle', 'academic_status', 'institution', 'location',
            'bio', 'avatar_url', 'xp_points', 'streak_days',
            'target_mastery', 'joined_date'
        ]
        read_only_fields = ['joined_date']

class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name', 'profile']

    def get_full_name(self, obj):
        name = f"{obj.first_name} {obj.last_name}".strip()
        return name if name else obj.username

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    full_name = serializers.CharField(required=False, allow_blank=True, default='')
    academic_status = serializers.CharField(required=False, allow_blank=True, default='University Student')

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'full_name', 'academic_status']

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("A user with that username already exists.")
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with that email already exists.")
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        full_name = validated_data.pop('full_name', '')
        academic_status = validated_data.pop('academic_status', 'University Student')

        first_name = ''
        last_name = ''
        if full_name:
            parts = full_name.split(' ', 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ''

        user = User.objects.create(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            first_name=first_name,
            last_name=last_name
        )
        user.set_password(password)
        user.save()

        # Handle for profile
        handle = user.username
        if UserProfile.objects.filter(handle=handle).exists():
            handle = f"{user.username}_{user.id}"

        UserProfile.objects.create(
            user=user,
            handle=handle,
            academic_status=academic_status
        )
        return user

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])

# ----------------- Subject & Quiz Serializers -----------------

class QuestionOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuestionOption
        fields = ['id', 'key', 'text']
        # Note: 'is_correct' is strictly excluded from client question endpoint

class QuestionDetailOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuestionOption
        fields = ['id', 'key', 'text', 'is_correct']

class QuestionSerializer(serializers.ModelSerializer):
    options = QuestionOptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = [
            'id', 'question_text', 'topic', 'diagram_type',
            'diagram_svg', 'hint', 'points', 'order', 'options'
        ]

class SubjectSerializer(serializers.ModelSerializer):
    quiz_count = serializers.SerializerMethodField()
    mastery_percentage = serializers.SerializerMethodField()
    questions_answered = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = [
            'id', 'name', 'slug', 'description', 'icon',
            'color', 'image_url', 'order', 'quiz_count',
            'mastery_percentage', 'questions_answered'
        ]

    def get_quiz_count(self, obj):
        return obj.quizzes.filter(is_active=True).count()

    def get_mastery_percentage(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            mastery = SubjectMastery.objects.filter(user=request.user, domain_name=obj.name).first()
            if mastery:
                return mastery.mastery_percentage
        return 0

    def get_questions_answered(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            mastery = SubjectMastery.objects.filter(user=request.user, domain_name=obj.name).first()
            if mastery:
                return mastery.questions_answered
        return 0

class QuizListSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_slug = serializers.CharField(source='subject.slug', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    question_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Quiz
        fields = [
            'id', 'title', 'slug', 'description', 'subject_name',
            'subject_slug', 'subject_color', 'difficulty',
            'estimated_minutes', 'question_count', 'plays_count',
            'image_url'
        ]

class QuizDetailSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_slug = serializers.CharField(source='subject.slug', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    questions = QuestionSerializer(many=True, read_only=True)
    question_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Quiz
        fields = [
            'id', 'title', 'slug', 'description', 'subject_name',
            'subject_slug', 'subject_color', 'difficulty',
            'estimated_minutes', 'question_count', 'plays_count',
            'image_url', 'questions'
        ]

# ----------------- Submission & Results Serializers -----------------

class QuestionAnswerSubmissionItem(serializers.Serializer):
    question_id = serializers.IntegerField(required=True)
    selected_key = serializers.CharField(required=False, allow_blank=True, max_length=2)
    time_spent_ms = serializers.FloatField(required=False, default=15000.0)
    hint_used = serializers.BooleanField(required=False, default=False)

class QuizSubmissionSerializer(serializers.Serializer):
    answers = QuestionAnswerSubmissionItem(many=True, required=True)
    total_time_seconds = serializers.IntegerField(required=False, default=60)
    hints_used = serializers.IntegerField(required=False, default=0)

class QuizResultSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True, default='')
    subject_name = serializers.CharField(source='quiz.subject.name', read_only=True, default='')

    class Meta:
        model = QuizResult
        fields = [
            'id', 'quiz', 'quiz_title', 'subject_name', 'title',
            'score_percentage', 'correct_count', 'missed_count',
            'hints_used', 'time_spent_seconds', 'answers_breakdown',
            'created_at'
        ]

class SubjectMasterySerializer(serializers.ModelSerializer):
    subject_id = serializers.IntegerField(source='subject.id', read_only=True, allow_null=True)

    class Meta:
        model = SubjectMastery
        fields = [
            'id', 'domain_name', 'subject_id', 'questions_answered',
            'correct_count', 'mastery_percentage', 'status', 'updated_at'
        ]

class LearningRecommendationSerializer(serializers.ModelSerializer):
    class Meta:
        model = LearningRecommendation
        fields = [
            'id', 'prediction', 'score', 'confidence',
            'insight_text', 'weak_areas', 'strong_areas',
            'recommendations', 'features_used', 'created_at'
        ]

class MLPredictionSerializer(serializers.Serializer):
    user_id = serializers.IntegerField(required=False, help_text="The database ID of the user (defaults to authenticated user).")
    subject_id = serializers.IntegerField(required=False, help_text="Optional subject ID to evaluate.")

