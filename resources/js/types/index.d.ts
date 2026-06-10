export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = T & {
    auth: { user: User };
    flash?: Record<string, string>;
};

export interface Tenant {
    id: number;
    name: string;
    slug: string;
    plan: 'free' | 'pro' | 'team';
    trial_ends_at: string | null;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'owner' | 'admin' | 'member';
    tenant_id: number;
    tenant?: Tenant;
}

export interface Project {
    id: number;
    name: string;
    slug: string;
    tagline: string | null;
    status: 'draft' | 'active' | 'paused' | 'shipped' | 'archived';
    domain: string | null;
    target_user_persona: string | null;
    problem_statement: string;
    ai_summary: string | null;
    total_time_savings_hrs: number;
    total_complexity_score: number;
    roi_score: number;
    use_cases?: UseCase[];
    use_cases_count?: number;
    created_at: string;
}

export interface UseCase {
    id: number;
    project_id: number;
    title: string;
    actor: string;
    trigger: string;
    outcome: string;
    status: 'idea' | 'defined' | 'in_progress' | 'done' | 'deferred' | 'dropped';
    priority: 'critical' | 'high' | 'medium' | 'low';
    time_savings_hrs_week: number;
    time_savings_hrs_month?: number;
    complexity_score: number;
    roi_score: number;
    ai_generated: boolean;
    accepted_at: string | null;
    sort_order: number;
    tags: string[] | null;
    detail?: UseCaseDetail;
    created_at: string;
}

export interface UseCaseDetail {
    id: number;
    use_case_id: number;
    preconditions: string | null;
    main_flow: string | null;
    alternate_flows: string | null;
    postconditions: string | null;
    acceptance_criteria: string[] | null;
    tech_notes: string | null;
}

export interface BuildSession {
    id: number;
    project_id: number;
    title: string;
    status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
    scheduled_at: string;
    started_at: string | null;
    completed_at: string | null;
    duration_minutes: number | null;
    use_case_ids: number[];
    claude_context_snapshot: string | null;
    session_notes: string | null;
    project?: Project;
}

export interface IngestionItem {
    id: number;
    raw_name: string;
    status: 'pending' | 'processing' | 'enriched' | 'converted' | 'failed';
    created_at: string;
}

export interface TimeSavingsSummary {
    total_use_cases: number;
    completed_use_cases: number;
    total_hrs_week: number;
    captured_hrs_week: number;
    completion_pct: number;
    estimated_annual_value: number;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}
