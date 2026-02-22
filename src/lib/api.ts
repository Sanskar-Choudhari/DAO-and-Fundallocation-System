const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

function getToken(): string | null {
    return localStorage.getItem('cp_token');
}

function authHeaders(): HeadersInit {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
            ...(options.headers || {}),
        },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
    return data as T;
}

export const api = {
    // Auth
    login: (email: string, password: string) =>
        request<{ token: string; user: { id: string; email: string; name: string; role: string } }>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),

    register: (email: string, password: string, name?: string) =>
        request<{ token: string; user: { id: string; email: string; name: string; role: string } }>('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, name }),
        }),

    // Issues
    getIssues: () => request<Issue[]>('/api/issues'),
    getIssue: (id: number) => request<Issue>(`/api/issues/${id}`),
    submitIssue: (data: { title: string; description: string; location: string; category: string; image_url?: string }) =>
        request<{ issue: Issue; ai: AIAnalysis }>('/api/issues', {
            method: 'POST',
            body: JSON.stringify(data),
        }),
    updateIssue: (id: number, data: { status?: string; cost_eth?: number }) =>
        request<{ message: string; issue: Issue }>(`/api/issues/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),
    voteIssue: (id: number) =>
        request<{ message: string; votes: number }>(`/api/issues/${id}/vote`, { method: 'POST' }),

    // Milestones
    getMilestones: (issueId: number) => request<Milestone[]>(`/api/issues/${issueId}/milestones`),
    approveMilestone: (issueId: number, milestoneId: number) =>
        request<{ message: string; milestone: Milestone }>(`/api/issues/${issueId}/milestones/${milestoneId}/approve`, {
            method: 'POST',
        }),

    // Stats
    getStats: () => request<Stats>('/api/stats'),

    // Transparency
    getTransparency: () => request<TransparencyData>('/api/transparency'),

    // Account
    getAccount: () => request<AccountData>('/api/account'),

    // AI
    analyzeIssue: (title: string, description: string) =>
        request<AIAnalysis>('/api/ai/analyze', {
            method: 'POST',
            body: JSON.stringify({ title, description }),
        }),
};

// -- Types --
export interface Issue {
    id: number;
    title: string;
    description: string;
    location: string;
    category: string;
    cost_eth: number;
    status: string;
    votes: number;
    ai_priority: number;
    ai_summary?: string;
    image_url?: string;
    created_at: string;
    submitter_name?: string;
}

export interface Milestone {
    id: number;
    issue_id: number;
    title: string;
    status: 'pending' | 'in-progress' | 'completed';
    funds_eth: number;
    order_index: number;
}

export interface Stats {
    treasury: string;
    activeIssues: number;
    ongoingProjects: number;
    fundsReleased: string;
    fundsReleasedPct: string;
}

export interface TransparencyData {
    barData: { name: string; allocated: number; released: number }[];
    pieData: { name: string; value: number }[];
    transactions: { hash: string; type: string; amount: string; date: string; status: string }[];
}

export interface AccountData {
    user: { id: string; email: string; name: string; wallet_address: string; role: string };
    activity: { issuesSubmitted: number; votesCast: number; proposalsApproved: number };
}

export interface AIAnalysis {
    category: string;
    priority: number;
    estimatedCostEth: number;
    summary: string;
}

export { getToken, BASE_URL };
