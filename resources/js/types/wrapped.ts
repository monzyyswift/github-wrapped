export type DataPeriod = 'year' | '90_days';

export interface WrappedProfile {
    username: string;
    name: string;
    avatar_url: string;
    bio: string | null;
    public_repos: number;
    followers: number;
    html_url: string;
    year: number;
}

export interface WrappedContributions {
    total: number;
    commits: number;
    pull_requests: number;
    issues: number;
    active_days: number;
    period: DataPeriod;
}

export interface WrappedLanguage {
    name: string;
    count: number;
    percentage: number;
    color: string;
}

export interface WrappedCommitHours {
    hours: number[];
    favorite_hour: number | null;
    favorite_period: string;
    period: DataPeriod;
    timezone?: string;
}

export interface WrappedStreak {
    longest_days: number;
    longest_start: string | null;
    longest_end: string | null;
    period: DataPeriod;
}

export interface WrappedTopRepo {
    name: string;
    full_name: string;
    description: string | null;
    url: string;
    stars: number;
    forks: number;
    language: string | null;
    recent_activity: number;
}

export interface WrappedPersona {
    title: string;
    tagline: string;
    badge: string;
}

export interface WrappedPayload {
    period: DataPeriod;
    profile: WrappedProfile;
    contributions: WrappedContributions;
    languages: WrappedLanguage[];
    commit_hours: WrappedCommitHours;
    streak: WrappedStreak;
    top_repo: WrappedTopRepo | null;
    persona: WrappedPersona;
    generated_at: string;
}

export interface WrappedError {
    message: string;
    type: string;
    status: number;
}
