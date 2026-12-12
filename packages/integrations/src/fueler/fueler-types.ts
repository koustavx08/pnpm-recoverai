/**
 * Configuration for Fueler proof of work platform.
 */
export interface FuelerConfig {
  readonly apiKey?: string;
  readonly username?: string;
  readonly baseUrl?: string;
}

/**
 * Project/Proof of Work to showcase.
 */
export interface FuelerProject {
  readonly title: string;
  readonly description: string;
  readonly coverImage?: string;
  readonly tags?: readonly string[];
  readonly skills?: readonly string[];
  readonly projectUrl?: string;
  readonly githubUrl?: string;
  readonly demoUrl?: string;
  readonly caseStudy?: {
    readonly problem: string;
    readonly approach: string;
    readonly solution: string;
    readonly results: string;
    readonly metrics?: Record<string, string | number>;
    readonly learnings?: string;
  };
  readonly media?: readonly {
    readonly type: "image" | "video" | "pdf" | "embed";
    readonly url: string;
    readonly caption?: string;
  }[];
  readonly collaborators?: readonly string[];
  readonly visibility?: "public" | "private" | "unlisted";
  readonly completedAt?: string;
}

/**
 * Published project response.
 */
export interface PublishedProject {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly url: string;
  readonly publishedAt: string;
  readonly views?: number;
  readonly likes?: number;
}

/**
 * Custom portfolio configuration.
 */
export interface CustomPortfolio {
  readonly name: string;
  readonly slug: string;
  readonly description?: string;
  readonly projectIds: readonly string[];
  readonly theme?: "light" | "dark" | "auto";
  readonly customDomain?: string;
}

/**
 * Portfolio response.
 */
export interface PortfolioResponse {
  readonly id: string;
  readonly slug: string;
  readonly url: string;
  readonly projectCount: number;
}

/**
 * Profile/Analytics data.
 */
export interface FuelerAnalytics {
  readonly profileViews: number;
  readonly projectViews: Record<string, number>;
  readonly topReferrers: { source: string; count: number }[];
  readonly skillBreakdown: { skill: string; count: number }[];
  readonly timeRange: { from: string; to: string };
}

/**
 * Hiring assignment submission.
 */
export interface AssignmentSubmission {
  readonly assignmentId: string;
  readonly projectId: string;
  readonly coverLetter?: string;
  readonly additionalLinks?: readonly string[];
}

/**
 * Assignment response.
 */
export interface AssignmentResponse {
  readonly id: string;
  readonly status: "submitted" | "viewed" | "shortlisted" | "rejected" | "accepted";
  readonly submittedAt: string;
  readonly viewedAt?: string;
  readonly feedback?: string;
}

/**
 * Generic Fueler API response.
 */
export interface FuelerResponse<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
}