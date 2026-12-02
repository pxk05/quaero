export interface UserProfile {
  handle: string;
  academic_status: string;
  institution: string;
  location: string;
  bio: string;
  avatar_url?: string;
  xp_points: number;
  streak_days: number;
  target_mastery: number;
  joined_date: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  profile?: UserProfile;
}

export interface Subject {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  image_url: string;
  order: number;
  quiz_count: number;
  mastery_percentage: number;
  questions_answered: number;
}

export interface QuestionOption {
  id: number;
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface Question {
  id: number;
  question_text: string;
  topic: string;
  diagram_type?: string;
  diagram_svg?: string;
  hint: string;
  points: number;
  order: number;
  options: QuestionOption[];
}

export interface Quiz {
  id: number;
  title: string;
  slug: string;
  description: string;
  subject_name: string;
  subject_slug: string;
  subject_color: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Adaptive';
  estimated_minutes: number;
  question_count: number;
  plays_count: number;
  image_url: string;
  questions?: Question[];
}

export interface AnswerBreakdownItem {
  question_id: number;
  question_text: string;
  topic: string;
  selected_key: string;
  correct_key: string;
  is_correct: boolean;
  explanation: string;
  hint: string;
  hint_used: boolean;
  time_spent_ms: number;
}

export interface TopicBreakdownItem {
  topic: string;
  accuracy: number;
  total: number;
  correct: number;
  status: 'Mastered' | 'Proficient' | 'Needs Practice';
}

export interface AdaptiveInsight {
  prediction: string;
  confidence: number;
  score: number;
  insight: string;
  recommendations: string[];
  topic_breakdown?: TopicBreakdownItem[];
}

export interface QuizSubmissionResponse {
  success: boolean;
  result_id: number;
  score_percentage: number;
  correct_count: number;
  missed_count: number;
  hints_used: number;
  time_spent_seconds: number;
  xp_earned: number;
  total_xp: number;
  mastery: {
    domain_name: string;
    percentage: number;
    status: string;
  };
  adaptive_insight: AdaptiveInsight;
  answers_breakdown: AnswerBreakdownItem[];
}

export interface QuizResultItem {
  id: number;
  quiz?: number;
  quiz_title: string;
  subject_name: string;
  title: string;
  score_percentage: number;
  correct_count: number;
  missed_count: number;
  hints_used: number;
  time_spent_seconds: number;
  answers_breakdown: AnswerBreakdownItem[];
  created_at: string;
}

export interface SkillMastery {
  domain_name: string;
  mastery_percentage: number;
  questions_answered: number;
  status: string;
  color?: string;
}

export interface DashboardData {
  success: boolean;
  user: {
    username: string;
    full_name: string;
    handle: string;
    academic_status: string;
    avatar_url?: string;
    xp_points: number;
    streak_days: number;
    target_mastery: number;
  };
  stats: {
    overall_mastery: number;
    total_quizzes: number;
    avg_score: number;
    xp_points: number;
    streak_days: number;
  };
  skill_masteries: SkillMastery[];
  recommended_quizzes: Quiz[];
  recent_results: QuizResultItem[];
  latest_recommendation?: {
    prediction: string;
    score: number;
    confidence: number;
    insight_text: string;
    weak_areas: string[];
    strong_areas: string[];
    recommendations: string[];
  };
}

export interface AnalyticsData {
  success: boolean;
  timeline: {
    date: string;
    score: number;
    title: string;
    time_spent: number;
    correct: number;
    missed: number;
  }[];
  domains: {
    domain: string;
    mastery: number;
    answered: number;
    correct: number;
    status: string;
  }[];
  summary: {
    total_quizzes: number;
    accuracy_rate: number;
    total_questions: number;
    total_correct: number;
    total_missed: number;
  };
}
