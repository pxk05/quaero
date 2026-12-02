from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from .models import (
    UserProfile, Subject, Quiz, Question, QuestionOption,
    SubjectMastery, QuizResult, LearningRecommendation
)
from .ml_engine import build_features_from_db, predict_adaptive_insight, FEATURE_NAMES

class QuaeroBackendTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Create test users
        self.user1 = User.objects.create_user(
            username="student1",
            email="student1@example.com",
            password="securePassword123",
            first_name="Student",
            last_name="One"
        )
        self.profile1 = UserProfile.objects.create(
            user=self.user1,
            handle="student1",
            academic_status="Undergraduate"
        )

        self.user2 = User.objects.create_user(
            username="student2",
            email="student2@example.com",
            password="securePassword456"
        )
        self.profile2 = UserProfile.objects.create(
            user=self.user2,
            handle="student2"
        )

        # Create Subject & Quiz
        self.subject = Subject.objects.create(
            name="Mathematics",
            slug="mathematics",
            description="Math benchmarks",
            color="#4338CA",
            icon="functions",
            order=1
        )
        self.quiz = Quiz.objects.create(
            subject=self.subject,
            title="Algebra Basics",
            slug="algebra-basics",
            difficulty="Intermediate",
            estimated_minutes=10,
            is_active=True
        )

        # Create Questions & Options
        self.q1 = Question.objects.create(
            quiz=self.quiz,
            question_text="What is 2 + 2?",
            topic="Basic Arithmetic",
            hint="Simple addition",
            explanation="2 + 2 = 4",
            order=0
        )
        QuestionOption.objects.create(question=self.q1, key="A", text="4", is_correct=True)
        QuestionOption.objects.create(question=self.q1, key="B", text="5", is_correct=False)
        QuestionOption.objects.create(question=self.q1, key="C", text="3", is_correct=False)
        QuestionOption.objects.create(question=self.q1, key="D", text="22", is_correct=False)

        self.q2 = Question.objects.create(
            quiz=self.quiz,
            question_text="What is 5 * 5?",
            topic="Basic Arithmetic",
            hint="Square of 5",
            explanation="5 * 5 = 25",
            order=1
        )
        QuestionOption.objects.create(question=self.q2, key="A", text="25", is_correct=True)
        QuestionOption.objects.create(question=self.q2, key="B", text="20", is_correct=False)
        QuestionOption.objects.create(question=self.q2, key="C", text="10", is_correct=False)
        QuestionOption.objects.create(question=self.q2, key="D", text="55", is_correct=False)

    def test_auth_registration(self):
        """Test user registration creates user and profile, and returns auth token."""
        response = self.client.post('/api/auth/register/', {
            "username": "newstudent",
            "email": "newstudent@example.com",
            "password": "Password999!",
            "full_name": "New Student",
            "academic_status": "High School Senior"
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["success"])
        self.assertIn("token", response.data)
        self.assertTrue(User.objects.filter(username="newstudent").exists())
        self.assertTrue(UserProfile.objects.filter(user__username="newstudent").exists())

    def test_auth_login_and_me(self):
        """Test user login returns token and /api/auth/me/ returns user details."""
        login_resp = self.client.post('/api/auth/login/', {
            "username": "student1",
            "password": "securePassword123"
        })
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data["token"]

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token)
        me_resp = self.client.get('/api/auth/me/')
        self.assertEqual(me_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(me_resp.data["user"]["username"], "student1")

    def test_quiz_detail_does_not_leak_correct_answers(self):
        """Ensure question options returned to frontend do not contain 'is_correct' flag."""
        response = self.client.get(f'/api/quizzes/{self.quiz.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        questions = response.data["questions"]
        self.assertEqual(len(questions), 2)
        for opt in questions[0]["options"]:
            self.assertNotIn("is_correct", opt)

    def test_quiz_submission_and_mastery_update(self):
        """Test quiz submission grades accurately, persists QuizResult, and updates SubjectMastery."""
        self.client.force_authenticate(user=self.user1)

        payload = {
            "answers": [
                {"question_id": self.q1.id, "selected_key": "A", "time_spent_ms": 12000, "hint_used": False},
                {"question_id": self.q2.id, "selected_key": "A", "time_spent_ms": 14000, "hint_used": False}
            ],
            "total_time_seconds": 26,
            "hints_used": 0
        }
        response = self.client.post(f'/api/quizzes/{self.quiz.id}/submit/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["score_percentage"], 100)
        self.assertEqual(response.data["correct_count"], 2)
        self.assertEqual(response.data["missed_count"], 0)

        # Verify DB records
        result = QuizResult.objects.get(id=response.data["result_id"])
        self.assertEqual(result.user, self.user1)
        self.assertEqual(result.score_percentage, 100)

        mastery = SubjectMastery.objects.get(user=self.user1, domain_name="Mathematics")
        self.assertEqual(mastery.mastery_percentage, 100)
        self.assertEqual(mastery.status, "Mastered")

    def test_user_data_isolation(self):
        """Ensure student2 cannot view student1's private quiz results."""
        # Create result for student1
        QuizResult.objects.create(
            user=self.user1,
            quiz=self.quiz,
            title="Student 1 Math Test",
            score_percentage=95,
            correct_count=2,
            missed_count=0
        )

        self.client.force_authenticate(user=self.user2)
        response = self.client.get('/api/quiz-results/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)

    def test_ml_feature_extraction_and_prediction(self):
        """Verify the 11 feature names, shape, and XGBoost inference."""
        # Give student1 some history
        QuizResult.objects.create(
            user=self.user1,
            quiz=self.quiz,
            title="History Math",
            score_percentage=80,
            correct_count=8,
            missed_count=2,
            hints_used=1
        )
        SubjectMastery.objects.create(
            user=self.user1,
            domain_name="Mathematics",
            subject=self.subject,
            questions_answered=10,
            correct_count=8,
            mastery_percentage=80,
            status="Proficient"
        )

        features, error = build_features_from_db(self.user1.id, subject_id=self.subject.id)
        self.assertIsNone(error)
        self.assertEqual(len(features), 11)
        self.assertEqual(len(FEATURE_NAMES), 11)

        result = predict_adaptive_insight(features, domain_name="Mathematics")
        self.assertTrue(result.get("success", False))
        self.assertIn("prediction", result)
        self.assertIn("confidence", result)
        self.assertIn("score", result)
        self.assertIn("insight", result)

    def test_health_check_endpoint(self):
        """Verify health check returns healthy status and loaded ML model."""
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["database"], "healthy")
        self.assertIn("ml_engine", response.data)

