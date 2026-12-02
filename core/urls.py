from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    home_view, health_check,
    register_api, login_api, logout_api, me_api,
    update_profile_api, change_password_api,
    SubjectViewSet, QuizViewSet,
    QuizResultViewSet, SubjectMasteryViewSet,
    dashboard_api, analytics_api, ml_predict_api
)

router = DefaultRouter()
router.register(r'subjects', SubjectViewSet, basename='subject')
router.register(r'quizzes', QuizViewSet, basename='quiz')
router.register(r'quiz-results', QuizResultViewSet, basename='quiz-result')
router.register(r'mastery', SubjectMasteryViewSet, basename='subject-mastery')

urlpatterns = [
    # Root & System
    path('', home_view, name='home'),
    path('api/health/', health_check, name='health_check'),

    # Auth
    path('api/auth/register/', register_api, name='auth_register'),
    path('api/auth/login/', login_api, name='auth_login'),
    path('api/auth/logout/', logout_api, name='auth_logout'),
    path('api/auth/me/', me_api, name='auth_me'),
    path('api/auth/profile/', update_profile_api, name='auth_update_profile'),
    path('api/auth/change-password/', change_password_api, name='auth_change_password'),

    # Dashboard & Analytics
    path('api/dashboard/', dashboard_api, name='dashboard_api'),
    path('api/analytics/', analytics_api, name='analytics_api'),

    # Adaptive ML Prediction
    path('api/predict/', ml_predict_api, name='api_predict'),

    # Router ViewSets
    path('api/', include(router.urls)),
]

