from django.contrib import admin
from .models import (
    UserProfile, Subject, Quiz, Question, QuestionOption,
    SubjectMastery, QuizResult, LearningRecommendation
)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'handle', 'academic_status', 'xp_points', 'streak_days', 'joined_date')
    search_fields = ('user__username', 'handle', 'academic_status')

class QuestionOptionInline(admin.TabularInline):
    model = QuestionOption
    extra = 4

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'quiz', 'topic', 'points', 'order')
    list_filter = ('quiz__subject', 'quiz', 'topic')
    search_fields = ('question_text', 'hint', 'explanation')
    inlines = [QuestionOptionInline]

class QuestionInline(admin.StackedInline):
    model = Question
    extra = 1
    show_change_link = True

@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'difficulty', 'estimated_minutes', 'plays_count', 'is_active')
    list_filter = ('subject', 'difficulty', 'is_active')
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}

@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon', 'color', 'order')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(SubjectMastery)
class SubjectMasteryAdmin(admin.ModelAdmin):
    list_display = ('user', 'domain_name', 'mastery_percentage', 'questions_answered', 'status', 'updated_at')
    list_filter = ('domain_name', 'status')
    search_fields = ('user__username', 'domain_name')

@admin.register(QuizResult)
class QuizResultAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'score_percentage', 'correct_count', 'missed_count', 'hints_used', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('user__username', 'title')

@admin.register(LearningRecommendation)
class LearningRecommendationAdmin(admin.ModelAdmin):
    list_display = ('user', 'prediction', 'confidence', 'score', 'created_at')
    list_filter = ('prediction', 'created_at')
    search_fields = ('user__username', 'prediction')

