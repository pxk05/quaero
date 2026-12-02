from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from core.models import (
    UserProfile, Subject, Quiz, Question, QuestionOption,
    SubjectMastery, QuizResult, LearningRecommendation
)

class Command(BaseCommand):
    help = "Seeds initial subjects, quizzes, questions, and demo student data for Quaero."

    def handle(self, *args, **options):
        self.stdout.write("Starting database seeding...")

        # 1. Create or update demo student
        user, created = User.objects.get_or_create(
            username="alex",
            defaults={
                "email": "alex.sharma@berkeley.edu",
                "first_name": "Alex",
                "last_name": "Sharma",
                "is_staff": False
            }
        )
        user.set_password("quaero123")
        user.save()

        profile, _ = UserProfile.objects.get_or_create(
            user=user,
            defaults={
                "handle": "alex_sharma",
                "academic_status": "University Student · Cognitive Science",
                "institution": "University of California, Berkeley",
                "location": "Berkeley, CA",
                "bio": "Exploring adaptive machine learning benchmarks, cognition models, and spaced repetition.",
                "avatar_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuBbQi7GSsypJl6kA7XYOnin0ySE7RDUw6Mfl5bAL54FqUnPsJ-WbIMpKyQie3ZlfXir6tIvgDkKowUbacW0OqrsjFlXMR9azJqZRLCHo_uYJ7Jv_KYCYzOThMghHksQhuTZNr1CvI5On3DyeDkNyvoQGRIHmH6etCMRQ6ben6uf1qRWGwOGVRbi7-PrR0GP5CX5MXTYRC0sDSB8ldocHfypx5jx_t-TufOUHsSo1345cx-OBrNkOzNt",
                "xp_points": 1420,
                "streak_days": 3,
                "target_mastery": 90
            }
        )

        # 2. Seed Subjects
        subjects_data = [
            {
                "name": "Mathematics",
                "slug": "mathematics",
                "description": "Calculus, Linear Algebra, Trigonometry, and Euclidean Geometry benchmarks.",
                "icon": "functions",
                "color": "#4338CA",
                "image_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuAF796YW45gQ8sgBKX1zJCQS6OezKBa2GZYNV0-yIiVoxNRIvag6ZguNBjqsh_L__GTfsCUVLDlcxPvx8VREddToejDiXIgyvikeuGdp18nqB7vBxjfx-nT2AFrLCarL5REcbtcRJUf7uFGaZxjW1qkI--Gn-vlYgVtTk1K5G6TqG3TBOPEVk4_5wRtSwCrRjGCV6oqIO6IbgidcwfMUOvPtK4GZQjDhRTGTrqueGou_7QJ6Vcr72GC",
                "order": 1
            },
            {
                "name": "Computer Science",
                "slug": "computer-science",
                "description": "Algorithms, Data Structures, Asymptotic Notation, and System Architecture.",
                "icon": "terminal",
                "color": "#2563EB",
                "image_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuDtu_GrficvuHIsprilNRNRyyMc1F2mktJIraqK_4qtqMEknoA5VXOC-TQ6WhAlgWrGDf4ezAWksjRm8uFAk0JRzBcjLQyC00G7H7qY9T6TE7-QTTldCMN42XLbHSDfLjhFmo3e1QvegV_qmnmM53PeDOwHnJB9iHLqOYH3DAl6zF8EY_CaZB3A5r5LmtnuCh5wmhR-0q7UzPGMjkGcWfoykuw4js9A8x94626B6ds81ISUT-1UgemA",
                "order": 2
            },
            {
                "name": "Biology",
                "slug": "biology",
                "description": "Cellular respiration, enzymatic pathways, genetic transmission, and biochemistry.",
                "icon": "biotech",
                "color": "#0D9488",
                "image_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuB0dN90fzt5kGPfWgPJI6hPXVlU7lmGcncVMLIN-N7ih8oSK6KjeT2pkzxtqbU_HmfTT7KgR3EPdZze1iY580wIYgSJ2yyKaAXE1otznhlF0XiM8SrRL5PM55pEvDmy0CK-OR2Lp2uYaGQSLBy8ThAUfX-f3Rz143TAk0cxZYUwQxVs1DQO-JENdowjkXhjMzoexX6BrklG94RVpdj0JgQmKWqjbS-0CIReSZ3UEvADb9aVz_XNXVpo",
                "order": 3
            },
            {
                "name": "Physics",
                "slug": "physics",
                "description": "Classical mechanics, momentum conservation, thermodynamics, and electromagnetism.",
                "icon": "bolt",
                "color": "#7C3AED",
                "image_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuDl52m2vkxmpzIH82dyRTNtrOhPljcE4Fv5QUH7dDOBZTlQ3451J9137Uvme6tIU3i2zYesYf7ENg7gsnaCaECiIVOBpVdMZFj9xh7pwTNjp-hsmmE2CuuH7iIQafXBjdny4uChywRzwNOSFEc7HtcIStT4IKd_GW3wgnAATYkwgooIKBreJzE7U_BS3Bk-VXBEhRNmAVWpEp5iQIZ4Mh8x5T8OndzB4t0dSIGCGP53HcmEjSsztJe-",
                "order": 4
            },
            {
                "name": "History",
                "slug": "history",
                "description": "Modern geopolitics, civilization milestones, and historical diplomacy.",
                "icon": "history_edu",
                "color": "#D97706",
                "image_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuCl2Q69q5wNp2ak5aPAvreYI3Lv938TK9wOI-iTYDZc9EPBi38STzZg0Ok-JT6FVSJPhG__vb7FhhKXLWBYVedM_7rCeR9actpoEgfw9i5VAGH30JRwZ-MAsN698Z1zhywwnhi-h5Mbu2CjlOEeFN1733OQnQ6rkeO2NNwyGDcBYEkIaj1F4Ht9r5iZeO9e5cVV_PWHxMJ06WeJ8Hm_6bmbS7T_SwLcY9dP0o2pa1edK4_1oWAwRJOv",
                "order": 5
            },
            {
                "name": "Languages",
                "slug": "languages",
                "description": "Spanish linguistics, subjunctive mood expressions, phonetics, and syntax.",
                "icon": "translate",
                "color": "#059669",
                "image_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdlIdKMvTH2unqcf9lcdq4T3Y9QkYnlH5wPK2sUGv7UB3-YzItSteMZ-dcj1jGZhovy0JyEWPEjyUw5WmSE89rBTx_XPg_hi2085St6JOU3_b9VoISp3azOC0-NaO61nXDm_zWPUMzyRXKrCpk6YWyHn62kaivj8v0aijCxAyfeyaAHWLsBz4S-_DvnBCxM7-s2B-28SQF94D1B9YAdPylJWowuS1nW2SJZF-Zyq09iuHGsCwx2vLS",
                "order": 6
            }
        ]

        subjects = {}
        for s_data in subjects_data:
            s_obj, _ = Subject.objects.update_or_create(
                slug=s_data["slug"],
                defaults=s_data
            )
            subjects[s_data["slug"]] = s_obj

        # 3. Seed Quizzes & Questions
        # Quiz 1: Pythagorean Theorem & Geometry (Math)
        q1, _ = Quiz.objects.update_or_create(
            slug="pythagorean-theorem-geometry",
            defaults={
                "subject": subjects["mathematics"],
                "title": "Pythagorean Theorem & Geometry",
                "description": "Master right-angle trigonometry, hypotenuse calculations, and quadratic geometric proofs.",
                "difficulty": "Adaptive",
                "estimated_minutes": 8,
                "plays_count": 3420,
                "image_url": subjects["mathematics"].image_url,
                "is_active": True
            }
        )

        q1_questions = [
            {
                "question_text": "Which equation correctly represents the Pythagorean Theorem for a right-angled triangle with legs a, b and hypotenuse c?",
                "topic": "Pythagorean Theorem",
                "diagram_type": "pythagorean_triangle",
                "hint": "Recall that the sum of the areas of the two squares on the legs equals the area of the square on the hypotenuse.",
                "explanation": "In any right-angled Euclidean triangle, the square of the hypotenuse is equal to the sum of the squares of the other two sides: a² + b² = c².",
                "order": 0,
                "options": [
                    ("A", "a² + b² = c²", True),
                    ("B", "a² - b² = c²", False),
                    ("C", "a + b = c", False),
                    ("D", "a² + c² = b²", False),
                ]
            },
            {
                "question_text": "In a right triangle where leg a = 3 and leg b = 4, what is the length of hypotenuse c?",
                "topic": "Pythagorean Theorem",
                "diagram_type": None,
                "hint": "Compute 3² + 4² and then take the square root.",
                "explanation": "c = √(3² + 4²) = √(9 + 16) = √25 = 5.",
                "order": 1,
                "options": [
                    ("A", "5", True),
                    ("B", "7", False),
                    ("C", "6", False),
                    ("D", "25", False),
                ]
            },
            {
                "question_text": "What is the positive solution to the quadratic equation x² - 5x + 6 = 0?",
                "topic": "Quadratic Equations",
                "diagram_type": None,
                "hint": "Factor into (x - p)(x - q) = 0 where p·q = 6 and p+q = 5.",
                "explanation": "Factoring gives (x - 2)(x - 3) = 0, so solutions are x = 2 and x = 3. Both are positive solutions.",
                "order": 2,
                "options": [
                    ("A", "x = 2 and x = 3", True),
                    ("B", "x = -2 and x = -3", False),
                    ("C", "x = 1 and x = 6", False),
                    ("D", "x = 5 and x = 6", False),
                ]
            },
            {
                "question_text": "In a right-angled triangle, if an acute angle θ has adjacent side 8 and hypotenuse 10, what is cos(θ)?",
                "topic": "Trigonometric Ratios",
                "diagram_type": None,
                "hint": "Cosine is defined as Adjacent divided by Hypotenuse.",
                "explanation": "cos(θ) = Adjacent / Hypotenuse = 8 / 10 = 0.8.",
                "order": 3,
                "options": [
                    ("A", "0.8 (4/5)", True),
                    ("B", "0.6 (3/5)", False),
                    ("C", "1.25 (5/4)", False),
                    ("D", "0.75 (3/4)", False),
                ]
            },
            {
                "question_text": "If a triangle has side lengths 5, 12, and 13, is it a right triangle?",
                "topic": "Algebra Fundamentals",
                "diagram_type": None,
                "hint": "Check if 5² + 12² equals 13².",
                "explanation": "5² + 12² = 25 + 144 = 169 = 13². By the converse of the Pythagorean Theorem, it is a right triangle.",
                "order": 4,
                "options": [
                    ("A", "Yes, because 5² + 12² = 13²", True),
                    ("B", "No, because 5 + 12 ≠ 13", False),
                    ("C", "Only in non-Euclidean space", False),
                    ("D", "Cannot be determined", False),
                ]
            }
        ]

        for q_data in q1_questions:
            options = q_data.pop("options")
            q_obj, _ = Question.objects.update_or_create(
                quiz=q1,
                order=q_data["order"],
                defaults=q_data
            )
            for key, opt_text, is_corr in options:
                QuestionOption.objects.update_or_create(
                    question=q_obj,
                    key=key,
                    defaults={"text": opt_text, "is_correct": is_corr}
                )

        # Quiz 2: Calculus Derivatives & Limits
        q2, _ = Quiz.objects.update_or_create(
            slug="calculus-derivatives-limits",
            defaults={
                "subject": subjects["mathematics"],
                "title": "Calculus: Derivatives & Limits",
                "description": "Continuous limits, polynomial derivatives, product/quotient rules, and rate of change.",
                "difficulty": "Adaptive",
                "estimated_minutes": 12,
                "plays_count": 3400,
                "image_url": subjects["mathematics"].image_url,
                "is_active": True
            }
        )
        q2_questions = [
            {
                "question_text": "What is the derivative of f(x) = 3x³ - 5x² + 7 with respect to x?",
                "topic": "Derivatives",
                "hint": "Apply the power rule: d/dx(xⁿ) = n·xⁿ⁻¹.",
                "explanation": "d/dx(3x³) = 9x², d/dx(-5x²) = -10x, d/dx(7) = 0. Thus f'(x) = 9x² - 10x.",
                "order": 0,
                "options": [
                    ("A", "9x² - 10x", True),
                    ("B", "9x³ - 10x²", False),
                    ("C", "3x² - 5x", False),
                    ("D", "9x² - 10x + 7", False),
                ]
            },
            {
                "question_text": "What is the limit of (sin x) / x as x approaches 0?",
                "topic": "Limits",
                "hint": "This is a fundamental trigonometric limit in calculus.",
                "explanation": "lim_{x→0} (sin x)/x = 1 (can be proved via squeeze theorem or L'Hôpital's rule).",
                "order": 1,
                "options": [
                    ("A", "1", True),
                    ("B", "0", False),
                    ("C", "Infinity", False),
                    ("D", "Undefined", False),
                ]
            },
            {
                "question_text": "Using the chain rule, what is the derivative of g(x) = (2x + 1)⁴?",
                "topic": "Chain Rule",
                "hint": "Let u = 2x+1, then d/dx(u⁴) = 4u³ · u'.",
                "explanation": "g'(x) = 4(2x + 1)³ · (2) = 8(2x + 1)³.",
                "order": 2,
                "options": [
                    ("A", "8(2x + 1)³", True),
                    ("B", "4(2x + 1)³", False),
                    ("C", "8(2x + 1)⁴", False),
                    ("D", "2(2x + 1)³", False),
                ]
            }
        ]
        for q_data in q2_questions:
            options = q_data.pop("options")
            q_obj, _ = Question.objects.update_or_create(quiz=q2, order=q_data["order"], defaults=q_data)
            for key, opt_text, is_corr in options:
                QuestionOption.objects.update_or_create(question=q_obj, key=key, defaults={"text": opt_text, "is_correct": is_corr})

        # Quiz 3: Cellular Respiration (Biology)
        q3, _ = Quiz.objects.update_or_create(
            slug="cellular-respiration-krebs",
            defaults={
                "subject": subjects["biology"],
                "title": "Cellular Respiration & Krebs Cycle",
                "description": "Mitochondrial electron transport chain, ATP synthesis pathways, and aerobic glycolysis.",
                "difficulty": "Advanced",
                "estimated_minutes": 15,
                "plays_count": 890,
                "image_url": subjects["biology"].image_url,
                "is_active": True
            }
        )
        q3_questions = [
            {
                "question_text": "Where does the Krebs Cycle (citric acid cycle) take place inside a eukaryotic cell?",
                "topic": "Mitochondrial Matrix",
                "hint": "Think about the inner compartment of the powerhouse of the cell.",
                "explanation": "The Krebs cycle occurs within the mitochondrial matrix in eukaryotes.",
                "order": 0,
                "options": [
                    ("A", "Mitochondrial Matrix", True),
                    ("B", "Cytoplasm", False),
                    ("C", "Outer Mitochondrial Membrane", False),
                    ("D", "Endoplasmic Reticulum", False),
                ]
            },
            {
                "question_text": "Which enzyme directly utilizes a proton gradient across the inner mitochondrial membrane to generate ATP?",
                "topic": "ATP Synthesis",
                "hint": "The enzyme name ends in 'synthase'.",
                "explanation": "ATP Synthase channels H⁺ ions down their electrochemical gradient to phosphorylate ADP into ATP.",
                "order": 1,
                "options": [
                    ("A", "ATP Synthase", True),
                    ("B", "Hexokinase", False),
                    ("C", "Pyruvate Dehydrogenase", False),
                    ("D", "Cytochrome c Oxidase", False),
                ]
            },
            {
                "question_text": "What is the net yield of ATP produced per glucose molecule during glycolysis alone?",
                "topic": "Glycolysis",
                "hint": "4 ATP produced minus 2 ATP consumed in the investment phase.",
                "explanation": "Glycolysis consumes 2 ATP and produces 4 ATP, yielding a net of 2 ATP per glucose molecule.",
                "order": 2,
                "options": [
                    ("A", "2 ATP", True),
                    ("B", "4 ATP", False),
                    ("C", "32 ATP", False),
                    ("D", "36 ATP", False),
                ]
            }
        ]
        for q_data in q3_questions:
            options = q_data.pop("options")
            q_obj, _ = Question.objects.update_or_create(quiz=q3, order=q_data["order"], defaults=q_data)
            for key, opt_text, is_corr in options:
                QuestionOption.objects.update_or_create(question=q_obj, key=key, defaults={"text": opt_text, "is_correct": is_corr})

        # Quiz 4: Python Data Structures & Big-O (CS)
        q4, _ = Quiz.objects.update_or_create(
            slug="python-data-structures-big-o",
            defaults={
                "subject": subjects["computer-science"],
                "title": "Python Data Structures & Big-O",
                "description": "Hash map internals, amortized list complexity, binary search trees, and asymptotic analysis.",
                "difficulty": "Intermediate",
                "estimated_minutes": 10,
                "plays_count": 2100,
                "image_url": subjects["computer-science"].image_url,
                "is_active": True
            }
        )
        q4_questions = [
            {
                "question_text": "What is the average-case time complexity of dictionary key lookup in Python?",
                "topic": "Hash Maps",
                "hint": "Python dictionaries are implemented with hash tables.",
                "explanation": "Average-case dictionary lookup is O(1) constant time due to hash table direct addressing.",
                "order": 0,
                "options": [
                    ("A", "O(1)", True),
                    ("B", "O(log n)", False),
                    ("C", "O(n)", False),
                    ("D", "O(n log n)", False),
                ]
            },
            {
                "question_text": "What is the worst-case time complexity of searching an element in a balanced Binary Search Tree (e.g. AVL tree)?",
                "topic": "Trees",
                "hint": "The height of a balanced tree with n nodes is log₂(n).",
                "explanation": "A balanced BST maintains height O(log n), so search, insertion, and deletion are all O(log n).",
                "order": 1,
                "options": [
                    ("A", "O(log n)", True),
                    ("B", "O(1)", False),
                    ("C", "O(n)", False),
                    ("D", "O(n²)", False),
                ]
            },
            {
                "question_text": "Which sorting algorithm achieves O(n log n) worst-case time complexity and is stable?",
                "topic": "Sorting Algorithms",
                "hint": "Python's built-in Timsort is a hybrid based on this divide-and-conquer algorithm.",
                "explanation": "Merge Sort guarantees O(n log n) in all cases (best, average, worst) and is stable.",
                "order": 2,
                "options": [
                    ("A", "Merge Sort", True),
                    ("B", "Quick Sort", False),
                    ("C", "Heap Sort", False),
                    ("D", "Selection Sort", False),
                ]
            }
        ]
        for q_data in q4_questions:
            options = q_data.pop("options")
            q_obj, _ = Question.objects.update_or_create(quiz=q4, order=q_data["order"], defaults=q_data)
            for key, opt_text, is_corr in options:
                QuestionOption.objects.update_or_create(question=q_obj, key=key, defaults={"text": opt_text, "is_correct": is_corr})

        # Quiz 5: Classical Mechanics (Physics)
        q5, _ = Quiz.objects.update_or_create(
            slug="classical-mechanics-momentum",
            defaults={
                "subject": subjects["physics"],
                "title": "Classical Mechanics & Momentum",
                "description": "Newtonian kinetics, elastic and inelastic collisions, energy conservation, and projectile motion.",
                "difficulty": "Intermediate",
                "estimated_minutes": 14,
                "plays_count": 950,
                "image_url": subjects["physics"].image_url,
                "is_active": True
            }
        )
        q5_questions = [
            {
                "question_text": "In a closed system with no external net force, what happens to the total linear momentum?",
                "topic": "Conservation of Momentum",
                "hint": "Recall Newton's Third Law and the law of conservation.",
                "explanation": "By the law of conservation of momentum, the total momentum remains constant in an isolated system.",
                "order": 0,
                "options": [
                    ("A", "It is conserved and remains constant", True),
                    ("B", "It decreases proportionally to heat loss", False),
                    ("C", "It increases with velocity squared", False),
                    ("D", "It drops to zero upon collision", False),
                ]
            }
        ]
        for q_data in q5_questions:
            options = q_data.pop("options")
            q_obj, _ = Question.objects.update_or_create(quiz=q5, order=q_data["order"], defaults=q_data)
            for key, opt_text, is_corr in options:
                QuestionOption.objects.update_or_create(question=q_obj, key=key, defaults={"text": opt_text, "is_correct": is_corr})

        # Quiz 6: Spanish Subjunctive Mood (Languages)
        q6, _ = Quiz.objects.update_or_create(
            slug="spanish-subjunctive-mood",
            defaults={
                "subject": subjects["languages"],
                "title": "Spanish Subjunctive Mood",
                "description": "WEIRDO triggers, irregular subjunctive conjugations, uncertainty expressions, and syntax.",
                "difficulty": "Beginner",
                "estimated_minutes": 10,
                "plays_count": 1500,
                "image_url": subjects["languages"].image_url,
                "is_active": True
            }
        )
        q6_questions = [
            {
                "question_text": "Which sentence correctly uses the present subjunctive form of 'tener'?",
                "topic": "Subjunctive Conjugation",
                "hint": "The phrase 'Espero que...' requires subjunctive.",
                "explanation": "'Espero que tú tengas un buen día' is correct because 'tengas' is the second-person singular present subjunctive of tener.",
                "order": 0,
                "options": [
                    ("A", "Espero que tú tengas un buen día.", True),
                    ("B", "Espero que tú tienes un buen día.", False),
                    ("C", "Espero que tú tenías un buen día.", False),
                    ("D", "Espero que tú tuviste un buen día.", False),
                ]
            }
        ]
        for q_data in q6_questions:
            options = q_data.pop("options")
            q_obj, _ = Question.objects.update_or_create(quiz=q6, order=q_data["order"], defaults=q_data)
            for key, opt_text, is_corr in options:
                QuestionOption.objects.update_or_create(question=q_obj, key=key, defaults={"text": opt_text, "is_correct": is_corr})

        # 4. Seed User Progress & Historical Masteries matching mockup
        mastery_entries = [
            {"domain": "Mathematics", "subject": subjects["mathematics"], "answered": 24, "correct": 20, "pct": 80, "status": "Proficient"},
            {"domain": "Computer Science", "subject": subjects["computer-science"], "answered": 18, "correct": 16, "pct": 85, "status": "Mastered"},
            {"domain": "Biology", "subject": subjects["biology"], "answered": 15, "correct": 9, "pct": 60, "status": "Needs Practice"},
            {"domain": "Geography", "subject": None, "answered": 20, "correct": 18, "pct": 90, "status": "Mastered"},
        ]

        for m_data in mastery_entries:
            SubjectMastery.objects.update_or_create(
                user=user,
                domain_name=m_data["domain"],
                defaults={
                    "subject": m_data["subject"],
                    "questions_answered": m_data["answered"],
                    "correct_count": m_data["correct"],
                    "mastery_percentage": m_data["pct"],
                    "status": m_data["status"]
                }
            )

        # Historical Quiz Results for Alex
        QuizResult.objects.update_or_create(
            user=user,
            title="Mathematics: Algebra & Trigonometry Foundations",
            defaults={
                "quiz": q1,
                "score_percentage": 85,
                "correct_count": 17,
                "missed_count": 3,
                "hints_used": 1,
                "time_spent_seconds": 522
            }
        )
        QuizResult.objects.update_or_create(
            user=user,
            title="Computer Science: Python Data Structures & Big-O",
            defaults={
                "quiz": q4,
                "score_percentage": 90,
                "correct_count": 9,
                "missed_count": 1,
                "hints_used": 0,
                "time_spent_seconds": 380
            }
        )

        self.stdout.write(self.style.SUCCESS("Database seeded successfully with subjects, quizzes, questions, and demo student!"))
