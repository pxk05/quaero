import {
  User,
  Subject,
  Quiz,
  QuizSubmissionResponse,
  QuizResultItem,
  DashboardData,
  AnalyticsData,
} from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('quaero_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }

    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (res.status === 401) {
      if (typeof window !== 'undefined' && !endpoint.includes('/auth/login/')) {
        localStorage.removeItem('quaero_token');
        localStorage.removeItem('quaero_user');
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errorMsg = data.error || data.detail || (typeof data === 'object' ? JSON.stringify(data) : 'An error occurred');
      throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    }

    return data as T;
  }

  // Auth
  async login(credentials: { username: string; password: string }) {
    return this.request<{ success: boolean; token: string; user: User }>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(data: { username: string; email?: string; password: string; full_name?: string; academic_status?: string }) {
    return this.request<{ success: boolean; token: string; user: User }>('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout() {
    return this.request<{ success: boolean; message: string }>('/api/auth/logout/', {
      method: 'POST',
    });
  }

  async getMe() {
    return this.request<{ success: boolean; user: User; stats: any }>('/api/auth/me/');
  }

  async updateProfile(data: any) {
    return this.request<{ success: boolean; user: User }>('/api/auth/profile/', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async changePassword(data: { old_password: string; new_password: string }) {
    return this.request<{ success: boolean; token: string }>('/api/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Subjects & Quizzes
  async getSubjects(): Promise<Subject[]> {
    return this.request<Subject[]>('/api/subjects/');
  }

  async getSubject(slug: string): Promise<Subject> {
    return this.request<Subject>(`/api/subjects/${slug}/`);
  }

  async getQuizzes(params?: { subject?: string; difficulty?: string; search?: string }): Promise<Quiz[]> {
    const query = new URLSearchParams();
    if (params?.subject) query.append('subject', params.subject);
    if (params?.difficulty) query.append('difficulty', params.difficulty);
    if (params?.search) query.append('search', params.search);
    const queryString = query.toString();
    return this.request<Quiz[]>(`/api/quizzes/${queryString ? `?${queryString}` : ''}`);
  }

  async getQuiz(id: number | string): Promise<Quiz> {
    return this.request<Quiz>(`/api/quizzes/${id}/`);
  }

  async submitQuiz(
    quizId: number | string,
    payload: {
      answers: { question_id: number; selected_key?: string; time_spent_ms?: number; hint_used?: boolean }[];
      total_time_seconds?: number;
      hints_used?: number;
    }
  ): Promise<QuizSubmissionResponse> {
    return this.request<QuizSubmissionResponse>(`/api/quizzes/${quizId}/submit/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Dashboard & Analytics
  async getDashboardData(): Promise<DashboardData> {
    return this.request<DashboardData>('/api/dashboard/');
  }

  async getAnalyticsData(): Promise<AnalyticsData> {
    return this.request<AnalyticsData>('/api/analytics/');
  }

  async getQuizResults(): Promise<QuizResultItem[]> {
    return this.request<QuizResultItem[]>('/api/quiz-results/');
  }

  async getQuizResult(id: number | string): Promise<QuizResultItem> {
    return this.request<QuizResultItem>(`/api/quiz-results/${id}/`);
  }

  async runMLPrediction(params?: { user_id?: number; subject_id?: number }) {
    return this.request<any>('/api/predict/', {
      method: 'POST',
      body: JSON.stringify(params || {}),
    });
  }
}

export const api = new ApiClient();
