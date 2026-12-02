import os
import joblib
import pandas as pd
import numpy as np
from django.conf import settings
from django.contrib.auth.models import User
from django.db import models

# Canonical feature list expected by the trained XGBoost model (quaero.pkl)
FEATURE_NAMES = [
    'attempt_count',
    'ms_first_response',
    'hint_count',
    'opportunity',
    'prior_interaction_count',
    'prior_correct_count',
    'prior_student_accuracy',
    'prior_hint_count',
    'skill_prior_interactions',
    'skill_prior_correct',
    'skill_prior_accuracy'
]

def get_ml_model():
    """Load the pre-trained XGBoost model from the workspace root."""
    base_dir = settings.BASE_DIR
    pkl_files = [f for f in os.listdir(base_dir) if f.endswith('.pkl')]
    if not pkl_files:
        return None
    model_path = os.path.join(base_dir, pkl_files[0])
    try:
        return joblib.load(model_path)
    except Exception as e:
        print(f"Error loading ML model from {model_path}: {e}")
        return None


model = get_ml_model()

def build_features_from_db(user_id, subject_id=None, session_data=None):
    """
    Extract the 11 canonical features for a student from their actual
    QuizResult and SubjectMastery history in the database.
    
    session_data can optionally pass current session telemetry:
      - attempt_count: int
      - ms_first_response: float (ms)
      - hint_count: int
      - opportunity: int
    """
    from .models import QuizResult, SubjectMastery, Subject

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return None, "User not found."

    session_data = session_data or {}
    
    # 1. Past quiz results
    quizzes = QuizResult.objects.filter(user=user)
    
    # Prior global stats
    prior_interaction_count = quizzes.aggregate(models.Sum('correct_count'))['correct_count__sum'] or 0
    prior_missed_count = quizzes.aggregate(models.Sum('missed_count'))['missed_count__sum'] or 0
    total_prior_questions = prior_interaction_count + prior_missed_count
    
    prior_correct_count = prior_interaction_count
    prior_student_accuracy = (float(prior_correct_count) / float(total_prior_questions)) if total_prior_questions > 0 else 0.8
    prior_hint_count = quizzes.aggregate(models.Sum('hints_used'))['hints_used__sum'] or 0

    # Skill/domain specific stats
    subject_obj = None
    if subject_id:
        try:
            subject_obj = Subject.objects.get(id=subject_id)
        except Subject.DoesNotExist:
            pass

    if subject_obj:
        domain_name = subject_obj.name
        mastery = SubjectMastery.objects.filter(user=user, domain_name=domain_name).first()
        if mastery:
            skill_prior_interactions = mastery.questions_answered
            skill_prior_correct = mastery.correct_count
            skill_prior_accuracy = (float(skill_prior_correct) / float(skill_prior_interactions)) if skill_prior_interactions > 0 else 0.75
        else:
            skill_prior_interactions = 0
            skill_prior_correct = 0
            skill_prior_accuracy = 0.75
    else:
        # Aggregate across all masteries
        masteries = SubjectMastery.objects.filter(user=user)
        total_m_answered = masteries.aggregate(models.Sum('questions_answered'))['questions_answered__sum'] or 0
        total_m_correct = masteries.aggregate(models.Sum('correct_count'))['correct_count__sum'] or 0
        skill_prior_interactions = total_m_answered
        skill_prior_correct = total_m_correct
        skill_prior_accuracy = (float(skill_prior_correct) / float(skill_prior_interactions)) if skill_prior_interactions > 0 else 0.75

    # Current session overrides or defaults
    attempt_count = float(session_data.get('attempt_count', 1.0))
    ms_first_response = float(session_data.get('ms_first_response', 18000.0))
    hint_count = float(session_data.get('hint_count', 0.0))
    opportunity = float(session_data.get('opportunity', skill_prior_interactions + 1))

    feature_dict = {
        'attempt_count': attempt_count,
        'ms_first_response': ms_first_response,
        'hint_count': hint_count,
        'opportunity': opportunity,
        'prior_interaction_count': float(total_prior_questions),
        'prior_correct_count': float(prior_correct_count),
        'prior_student_accuracy': float(prior_student_accuracy),
        'prior_hint_count': float(prior_hint_count),
        'skill_prior_interactions': float(skill_prior_interactions),
        'skill_prior_correct': float(skill_prior_correct),
        'skill_prior_accuracy': float(skill_prior_accuracy)
    }

    # Return ordered list and dictionary
    ordered_features = [feature_dict[k] for k in FEATURE_NAMES]
    return ordered_features, None

def predict_adaptive_insight(features, domain_name="Core Foundations"):
    """
    Run native XGBoost Booster prediction using the 11 extracted features.
    """
    if model is None:
        return {
            "error": "XGBoost model (.pkl) is not loaded.",
            "prediction": "Mastery in Progress",
            "score": 0.75,
            "confidence": 0.75,
            "recommendations": [
                "Review recent quiz mistakes.",
                "Practice foundational concepts."
            ]
        }

    try:
        import xgboost as xgb

        # Preserve the exact 11-feature order.
        if isinstance(features, dict):
            values = [features[k] for k in FEATURE_NAMES]
        else:
            values = list(features)

        if len(values) != len(FEATURE_NAMES):
            raise ValueError(
                f"Expected {len(FEATURE_NAMES)} features, got {len(values)}"
            )

        df = pd.DataFrame([values], columns=FEATURE_NAMES)

        # Native XGBoost Booster requires DMatrix.
        dmatrix = xgb.DMatrix(
            df,
            feature_names=FEATURE_NAMES
        )

        probabilities = model.predict(dmatrix)
        prob_mastered = float(probabilities[0])

        pred_code = 1 if prob_mastered >= 0.5 else 0
        confidence = max(prob_mastered, 1.0 - prob_mastered)

        if pred_code == 1:
            status_label = "Ready for Acceleration"
            insight_text = (
                f"Strong performance detected in {domain_name}. "
                f"Recommended: advance to higher-order and multi-step questions."
            )
            recommendations = [
                f"Advance to the next difficulty tier in {domain_name}.",
                "Try timed benchmark challenges.",
                "Explore related interdisciplinary topics."
            ]
        else:
            status_label = "Foundational Reinforcement Recommended"
            insight_text = (
                f"Foundational reinforcement is recommended for {domain_name}. "
                f"Focus on core concepts before moving to more difficult questions."
            )
            recommendations = [
                f"Review missed questions in {domain_name}.",
                "Practice foundational questions before timed quizzes.",
                "Review key formulas and concepts."
            ]

        return {
            "success": True,
            "prediction": status_label,
            "prediction_code": pred_code,
            "confidence": round(confidence, 4),
            "score": round(prob_mastered * 100.0, 1),
            "insight": insight_text,
            "recommendations": recommendations,
            "features": {
                name: float(df.iloc[0][name])
                for name in FEATURE_NAMES
            }
        }

    except Exception as e:
        return {
            "error": str(e),
            "prediction": "Adaptive Baseline",
            "score": 75.0,
            "confidence": 0.70,
            "insight": f"Baseline assessment active for {domain_name}.",
            "recommendations": [
                "Continue regular practice to build your mastery baseline."
            ]
        }
