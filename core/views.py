import logging
from django.http import JsonResponse
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import models
from django.db.models import Avg, Sum, Count
from django.utils import timezone
from rest_framework import status, viewsets, permissions
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, action, renderer_classes
from rest_framework.renderers import JSONRenderer, BrowsableAPIRenderer
from rest_framework.response import Response

from .models import (
    UserProfile, Subject, Quiz, Question, QuestionOption,
    SubjectMastery, QuizResult, LearningRecommendation
)
from .serializers import (
    UserSerializer, UserProfileSerializer, RegisterSerializer,
    LoginSerializer, ChangePasswordSerializer, SubjectSerializer,
    QuizListSerializer, QuizDetailSerializer, QuizSubmissionSerializer,
    QuizResultSerializer, SubjectMasterySerializer,
    LearningRecommendationSerializer, MLPredictionSerializer
)
from .ml_engine import predict_adaptive_insight, build_features_from_db, model, FEATURE_NAMES

logger = logging.getLogger(__name__)

# ----------------- Root & Health -----------------

def home_view(request):
    return JsonResponse({
        "project": "Quaero Adaptive Learning Platform API",
        "version": "3.2.0",
        "status": "Active",
        "ml_model_loaded": model is not None,
        "endpoints": {
            "health": "/api/health/",
            "auth_register": "/api/auth/register/",
            "auth_login": "/api/auth/login/",
            "auth_me": "/api/auth/me/",
            "subjects": "/api/subjects/",
            "quizzes": "/api/quizzes/",
            "dashboard": "/api/dashboard/",
            "analytics": "/api/analytics/",
            "predict": "/api/predict/",
            "admin": "/admin/"
        }
    })

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    db_status = "healthy"
    try:
        User.objects.count()
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return Response({
        "status": "healthy" if db_status == "healthy" and model is not None else "degraded",
        "database": db_status,
        "ml_engine": "loaded" if model is not None else "unavailable",
        "features": FEATURE_NAMES,
        "timestamp": timezone.now().isoformat()
    })

# ----------------- Auth Views -----------------

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_api(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        user_data = UserSerializer(user).data
        return Response({
            "success": True,
            "message": "User registered successfully.",
            "token": token.key,
            "user": user_data
        }, status=status.HTTP_201_CREATED)
    return Response({
        "success": False,
        "error": serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_api(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        username = serializer.validated_data['username']
        password = serializer.validated_data['password']
        user = authenticate(username=username, password=password)
        if user is not None:
            token, _ = Token.objects.get_or_create(user=user)
            user_data = UserSerializer(user).data
            return Response({
                "success": True,
                "message": "Login successful.",
                "token": token.key,
                "user": user_data
            }, status=status.HTTP_200_OK)
        return Response({
            "success": False,
            "error": "Invalid username or password."
        }, status=status.HTTP_401_UNAUTHORIZED)
    return Response({
        "success": False,
        "error": serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout_api(request):
    try:
        request.user.auth_token.delete()
    except Exception:
        pass
    return Response({
        "success": True,
        "message": "Successfully logged out."
    }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def me_api(request):
    profile, _ = UserProfile.objects.get_or_create(
        user=request.user,
        defaults={'handle': request.user.username}
    )
    user_data = UserSerializer(request.user).data
    
    # Calculate overall mastery percentage
    masteries = SubjectMastery.objects.filter(user=request.user)
    avg_mastery = masteries.aggregate(Avg('mastery_percentage'))['mastery_percentage__avg'] or 0
    total_quizzes = QuizResult.objects.filter(user=request.user).count()
    avg_score = QuizResult.objects.filter(user=request.user).aggregate(Avg('score_percentage'))['score_percentage__avg'] or 0

    return Response({
        "success": True,
        "user": user_data,
        "stats": {
            "overall_mastery": round(avg_mastery),
            "total_quizzes": total_quizzes,
            "avg_score": round(avg_score),
            "xp_points": profile.xp_points,
            "streak_days": profile.streak_days
        }
    })

@api_view(['PATCH', 'PUT'])
@permission_classes([permissions.IsAuthenticated])
def update_profile_api(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    
    # Update user basic fields if provided
    first_name = request.data.get('first_name')
    if first_name is not None:
        request.user.first_name = first_name
    last_name = request.data.get('last_name')
    if last_name is not None:
        request.user.last_name = last_name
    email = request.data.get('email')
    if email is not None:
        request.user.email = email
    request.user.save()

    # Update profile fields
    serializer = UserProfileSerializer(profile, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        user_data = UserSerializer(request.user).data
        return Response({
            "success": True,
            "message": "Profile updated successfully.",
            "user": user_data
        })
    return Response({"success": False, "error": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def change_password_api(request):
    serializer = ChangePasswordSerializer(data=request.data)
    if serializer.is_valid():
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response({"success": False, "error": "Current password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        # Regenerate token
        Token.objects.filter(user=user).delete()
        new_token = Token.objects.create(user=user)
        return Response({
            "success": True,
            "message": "Password changed successfully.",
            "token": new_token.key
        })
    return Response({"success": False, "error": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

# ----------------- Subject & Quiz ViewSets -----------------

class SubjectViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Subject.objects.all().order_by('order', 'name')
    serializer_class = SubjectSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

class QuizViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.AllowAny]
    lookup_field = 'id'

    def get_queryset(self):
        queryset = Quiz.objects.filter(is_active=True).select_related('subject').prefetch_related('questions__options')
        subject_slug = self.request.query_params.get('subject')
        difficulty = self.request.query_params.get('difficulty')
        search = self.request.query_params.get('search')
        
        if subject_slug:
            queryset = queryset.filter(subject__slug=subject_slug)
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
        if search:
            queryset = queryset.filter(models.Q(title__icontains=search) | models.Q(description__icontains=search))
        return queryset

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return QuizDetailSerializer
        return QuizListSerializer

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def submit(self, request, id=None):
        quiz = self.get_object()
        serializer = QuizSubmissionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"success": False, "error": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        submission_answers = serializer.validated_data['answers']
        total_time_seconds = serializer.validated_data.get('total_time_seconds', 60)
        hints_used = serializer.validated_data.get('hints_used', 0)

        questions = {q.id: q for q in quiz.questions.prefetch_related('options').all()}
        
        correct_count = 0
        missed_count = 0
        answers_breakdown = []
        topic_stats = {}

        for item in submission_answers:
            q_id = item['question_id']
            selected_key = (item.get('selected_key') or '').strip().upper()
            hint_used = item.get('hint_used', False)
            time_spent_ms = item.get('time_spent_ms', 15000.0)

            question = questions.get(q_id)
            if not question:
                continue

            # Find correct option
            correct_opt = next((opt for opt in question.options.all() if opt.is_correct), None)
            correct_key = correct_opt.key if correct_opt else None
            is_correct = bool(selected_key and selected_key == correct_key)

            if is_correct:
                correct_count += 1
            else:
                missed_count += 1

            topic = question.topic or quiz.subject.name
            if topic not in topic_stats:
                topic_stats[topic] = {'total': 0, 'correct': 0}
            topic_stats[topic]['total'] += 1
            if is_correct:
                topic_stats[topic]['correct'] += 1

            answers_breakdown.append({
                "question_id": question.id,
                "question_text": question.question_text,
                "topic": topic,
                "selected_key": selected_key,
                "correct_key": correct_key,
                "is_correct": is_correct,
                "explanation": question.explanation,
                "hint": question.hint,
                "hint_used": hint_used,
                "time_spent_ms": time_spent_ms
            })

        total_questions = correct_count + missed_count
        score_percentage = round((correct_count / total_questions * 100)) if total_questions > 0 else 0

        # Increment plays count
        quiz.plays_count += 1
        quiz.save(update_fields=['plays_count'])

        # Persist QuizResult
        quiz_result = QuizResult.objects.create(
            user=request.user,
            quiz=quiz,
            title=f"{quiz.subject.name}: {quiz.title}",
            score_percentage=score_percentage,
            correct_count=correct_count,
            missed_count=missed_count,
            hints_used=hints_used,
            time_spent_seconds=total_time_seconds,
            answers_breakdown=answers_breakdown
        )

        # Update or create SubjectMastery
        mastery, _ = SubjectMastery.objects.get_or_create(
            user=request.user,
            domain_name=quiz.subject.name,
            defaults={'subject': quiz.subject}
        )
        mastery.questions_answered += total_questions
        mastery.correct_count += correct_count
        new_mastery_pct = round((mastery.correct_count / max(1, mastery.questions_answered)) * 100)
        mastery.mastery_percentage = new_mastery_pct
        
        if new_mastery_pct >= 85:
            mastery.status = 'Mastered'
        elif new_mastery_pct >= 65:
            mastery.status = 'Proficient'
        else:
            mastery.status = 'Needs Practice'
        mastery.save()

        # Update User XP & streak
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        xp_gain = (correct_count * 10) + (30 if score_percentage >= 80 else 10)
        profile.xp_points += xp_gain
        profile.save(update_fields=['xp_points'])

        # Run XGBoost Feature Extraction & Prediction
        avg_ms_response = (total_time_seconds / max(1, total_questions)) * 1000.0
        session_telemetry = {
            'attempt_count': 1.0,
            'ms_first_response': avg_ms_response,
            'hint_count': float(hints_used),
            'opportunity': float(mastery.questions_answered)
        }

        features, _ = build_features_from_db(
            user_id=request.user.id,
            subject_id=quiz.subject.id,
            session_data=session_telemetry
        )

        ml_result = predict_adaptive_insight(features, domain_name=quiz.subject.name)

        # Build topic breakdowns
        topic_breakdown_list = []
        weak_topics = []
        strong_topics = []
        for top_name, stats in topic_stats.items():
            top_acc = round((stats['correct'] / max(1, stats['total'])) * 100)
            if top_acc >= 80:
                top_status = "Mastered"
                strong_topics.append(top_name)
            elif top_acc >= 65:
                top_status = "Proficient"
            else:
                top_status = "Needs Practice"
                weak_topics.append(top_name)

            topic_breakdown_list.append({
                "topic": top_name,
                "accuracy": top_acc,
                "total": stats['total'],
                "correct": stats['correct'],
                "status": top_status
            })

        # Save LearningRecommendation log
        rec_log = LearningRecommendation.objects.create(
            user=request.user,
            quiz_result=quiz_result,
            prediction=ml_result.get('prediction', 'Mastery in Progress'),
            score=ml_result.get('score', float(score_percentage)),
            confidence=ml_result.get('confidence', 0.85),
            insight_text=ml_result.get('insight', ''),
            weak_areas=weak_topics,
            strong_areas=strong_topics,
            recommendations=ml_result.get('recommendations', []),
            features_used=features
        )

        return Response({
            "success": True,
            "result_id": quiz_result.id,
            "score_percentage": score_percentage,
            "correct_count": correct_count,
            "missed_count": missed_count,
            "hints_used": hints_used,
            "time_spent_seconds": total_time_seconds,
            "xp_earned": xp_gain,
            "total_xp": profile.xp_points,
            "mastery": {
                "domain_name": mastery.domain_name,
                "percentage": mastery.mastery_percentage,
                "status": mastery.status
            },
            "adaptive_insight": {
                "prediction": ml_result.get('prediction'),
                "confidence": ml_result.get('confidence'),
                "score": ml_result.get('score'),
                "insight": ml_result.get('insight'),
                "recommendations": ml_result.get('recommendations'),
                "topic_breakdown": topic_breakdown_list
            },
            "answers_breakdown": answers_breakdown
        }, status=status.HTTP_200_OK)

# ----------------- Results & Masteries ViewSets -----------------

class QuizResultViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = QuizResultSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return QuizResult.objects.filter(user=self.request.user).select_related('quiz', 'quiz__subject')

class SubjectMasteryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SubjectMasterySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SubjectMastery.objects.filter(user=self.request.user).select_related('subject')

# ----------------- Dashboard & Analytics Views -----------------

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_api(request):
    user = request.user
    profile, _ = UserProfile.objects.get_or_create(user=user, defaults={'handle': user.username})

    quizzes_taken = QuizResult.objects.filter(user=user)
    total_quizzes = quizzes_taken.count()
    avg_score = quizzes_taken.aggregate(Avg('score_percentage'))['score_percentage__avg'] or 0.0

    masteries = SubjectMastery.objects.filter(user=user).select_related('subject')
    avg_mastery = masteries.aggregate(Avg('mastery_percentage'))['mastery_percentage__avg'] or 0.0

    # Skill mastery list
    skill_masteries = []
    for m in masteries:
        skill_masteries.append({
            "domain_name": m.domain_name,
            "mastery_percentage": m.mastery_percentage,
            "questions_answered": m.questions_answered,
            "status": m.status,
            "color": m.subject.color if m.subject else "#4338CA"
        })

    # Recommended quizzes
    recommended_quizzes = Quiz.objects.filter(is_active=True).select_related('subject')[:6]
    rec_quiz_data = QuizListSerializer(recommended_quizzes, many=True).data

    # Latest recommendation
    latest_rec = LearningRecommendation.objects.filter(user=user).first()
    rec_data = LearningRecommendationSerializer(latest_rec).data if latest_rec else None

    # Recent results
    recent_results = QuizResultSerializer(quizzes_taken[:5], many=True).data

    return Response({
        "success": True,
        "user": {
            "username": user.username,
            "full_name": f"{user.first_name} {user.last_name}".strip() or user.username,
            "handle": profile.handle,
            "academic_status": profile.academic_status,
            "avatar_url": profile.avatar_url,
            "xp_points": profile.xp_points,
            "streak_days": profile.streak_days,
            "target_mastery": profile.target_mastery
        },
        "stats": {
            "overall_mastery": round(avg_mastery),
            "total_quizzes": total_quizzes,
            "avg_score": round(avg_score),
            "xp_points": profile.xp_points,
            "streak_days": profile.streak_days
        },
        "skill_masteries": skill_masteries,
        "recommended_quizzes": rec_quiz_data,
        "recent_results": recent_results,
        "latest_recommendation": rec_data
    })

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def analytics_api(request):
    user = request.user
    quizzes = QuizResult.objects.filter(user=user).order_by('created_at')

    timeline = []
    for q in quizzes:
        timeline.append({
            "date": q.created_at.strftime('%b %d'),
            "score": q.score_percentage,
            "title": q.title,
            "time_spent": q.time_spent_seconds,
            "correct": q.correct_count,
            "missed": q.missed_count
        })

    masteries = SubjectMastery.objects.filter(user=user)
    domain_data = [{
        "domain": m.domain_name,
        "mastery": m.mastery_percentage,
        "answered": m.questions_answered,
        "correct": m.correct_count,
        "status": m.status
    } for m in masteries]

    total_correct = quizzes.aggregate(Sum('correct_count'))['correct_count__sum'] or 0
    total_missed = quizzes.aggregate(Sum('missed_count'))['missed_count__sum'] or 0
    total_q = total_correct + total_missed
    accuracy_rate = round((total_correct / total_q) * 100) if total_q > 0 else 0

    return Response({
        "success": True,
        "timeline": timeline,
        "domains": domain_data,
        "summary": {
            "total_quizzes": quizzes.count(),
            "accuracy_rate": accuracy_rate,
            "total_questions": total_q,
            "total_correct": total_correct,
            "total_missed": total_missed
        }
    })

# ----------------- ML Predict API -----------------

@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
@renderer_classes([JSONRenderer, BrowsableAPIRenderer])
def ml_predict_api(request):
    if request.method == 'GET':
        return Response({
            "message": "Send a POST request with optional 'user_id' (defaults to authenticated user) to extract 11 features and run XGBoost prediction.",
            "features": FEATURE_NAMES,
            "example_payload": {
                "user_id": 1,
                "subject_id": 1
            }
        })

    if model is None:
        return Response({"error": "ML model is not loaded."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    serializer = MLPredictionSerializer(data=request.data)
    if serializer.is_valid():
        user_id = serializer.validated_data.get('user_id')
        if not user_id and request.user.is_authenticated:
            user_id = request.user.id
        elif not user_id:
            user_id = 1 # default demo user

        subject_id = serializer.validated_data.get('subject_id')
        features, error = build_features_from_db(user_id=user_id, subject_id=subject_id)
        if error:
            return Response({"error": error}, status=status.HTTP_404_NOT_FOUND)

        domain_name = "Core Curriculum"
        if subject_id:
            sub = Subject.objects.filter(id=subject_id).first()
            if sub:
                domain_name = sub.name

        prediction_result = predict_adaptive_insight(features, domain_name=domain_name)
        return Response({
            "success": True,
            "user_id": user_id,
            "domain": domain_name,
            "features_extracted": features,
            "features_labeled": prediction_result.get('features', {}),
            "prediction": prediction_result.get('prediction'),
            "prediction_code": prediction_result.get('prediction_code'),
            "confidence": prediction_result.get('confidence'),
            "score": prediction_result.get('score'),
            "insight": prediction_result.get('insight'),
            "recommendations": prediction_result.get('recommendations')
        }, status=status.HTTP_200_OK)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

