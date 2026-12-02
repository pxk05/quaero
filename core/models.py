from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    handle = models.CharField(max_length=50, unique=True)
    academic_status = models.CharField(max_length=100, default='University Student')
    institution = models.CharField(max_length=150, default='University of California, Berkeley')
    location = models.CharField(max_length=100, default='Berkeley, CA')
    bio = models.CharField(max_length=255, blank=True, default='Exploring adaptive machine learning and cognition benchmarks.')
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    avatar_url = models.URLField(max_length=500, blank=True, null=True)
    xp_points = models.IntegerField(default=120)
    streak_days = models.IntegerField(default=3)
    target_mastery = models.IntegerField(default=90)
    joined_date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} (@{self.handle})"

class Subject(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, default='school')
    color = models.CharField(max_length=30, default='#4338CA')
    image_url = models.URLField(max_length=500, blank=True)
    order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'name']

    def __str__(self):
        return self.name

class Quiz(models.Model):
    DIFFICULTY_CHOICES = [
        ('Beginner', 'Beginner'),
        ('Intermediate', 'Intermediate'),
        ('Advanced', 'Advanced'),
        ('Adaptive', 'Adaptive Difficulty'),
    ]

    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='quizzes')
    title = models.CharField(max_length=150)
    slug = models.SlugField(max_length=150, unique=True)
    description = models.TextField(blank=True)
    difficulty = models.CharField(max_length=30, choices=DIFFICULTY_CHOICES, default='Intermediate')
    estimated_minutes = models.IntegerField(default=10)
    plays_count = models.IntegerField(default=0)
    image_url = models.URLField(max_length=500, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Quizzes'
        ordering = ['-plays_count', 'title']

    def __str__(self):
        return f"{self.subject.name} - {self.title}"

    @property
    def question_count(self):
        return self.questions.count()

class Question(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    topic = models.CharField(max_length=100, default='General')
    diagram_type = models.CharField(max_length=50, blank=True, null=True) # e.g. 'pythagorean_triangle', 'calculus_graph'
    diagram_svg = models.TextField(blank=True, null=True)
    hint = models.TextField(blank=True, default='')
    explanation = models.TextField(blank=True, default='')
    points = models.IntegerField(default=10)
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return f"Q{self.order + 1} ({self.quiz.title}): {self.question_text[:50]}"

class QuestionOption(models.Model):
    OPTION_KEYS = [
        ('A', 'A'),
        ('B', 'B'),
        ('C', 'C'),
        ('D', 'D'),
    ]

    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    key = models.CharField(max_length=2, choices=OPTION_KEYS)
    text = models.CharField(max_length=300)
    is_correct = models.BooleanField(default=False)

    class Meta:
        ordering = ['key']
        unique_together = ('question', 'key')

    def __str__(self):
        return f"{self.question.id} [{self.key}]: {self.text}"

class SubjectMastery(models.Model):
    STATUS_CHOICES = [
        ('Needs Practice', 'Needs Practice'),
        ('Proficient', 'Proficient'),
        ('Mastered', 'Mastered'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='masteries')
    subject = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True, related_name='user_masteries')
    domain_name = models.CharField(max_length=100)
    questions_answered = models.IntegerField(default=0)
    correct_count = models.IntegerField(default=0)
    mastery_percentage = models.IntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Proficient')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'domain_name')
        verbose_name_plural = 'Subject Masteries'

    def __str__(self):
        return f"{self.user.username} - {self.domain_name} ({self.mastery_percentage}%)"

class QuizResult(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='quiz_results')
    quiz = models.ForeignKey(Quiz, on_delete=models.SET_NULL, null=True, blank=True, related_name='results')
    title = models.CharField(max_length=150)
    score_percentage = models.IntegerField()
    correct_count = models.IntegerField()
    missed_count = models.IntegerField()
    hints_used = models.IntegerField(default=0)
    time_spent_seconds = models.IntegerField(default=0)
    answers_breakdown = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title} ({self.score_percentage}%)"

class LearningRecommendation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='recommendations')
    quiz_result = models.ForeignKey(QuizResult, on_delete=models.SET_NULL, null=True, blank=True)
    prediction = models.CharField(max_length=100) # e.g. "Ready for Acceleration", "Needs Foundational Reinforcement"
    score = models.FloatField(default=0.0)
    confidence = models.FloatField(default=0.0)
    insight_text = models.TextField(blank=True)
    weak_areas = models.JSONField(default=list, blank=True)
    strong_areas = models.JSONField(default=list, blank=True)
    recommendations = models.JSONField(default=list, blank=True)
    features_used = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.prediction} ({self.created_at.strftime('%Y-%m-%d')})"

