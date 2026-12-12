/**
 * Configuration for ArgosX security testing platform.
 */
export interface ArgosXConfig {
  readonly apiKey?: string;
  readonly baseUrl?: string;
}

/**
 * Scan modes available.
 */
export type ScanMode = "free" | "pro" | "human-reviewed";

/**
 * Scan request options.
 */
export interface ScanRequest {
  readonly url: string;
  readonly mode?: ScanMode;
  readonly testLogin?: {
    readonly username: string;
    readonly password: string;
    readonly loginUrl?: string;
  };
  readonly campaign?: string;
}

/**
 * Scan response with cycle ID.
 */
export interface ScanResponse {
  readonly cycleId: string;
  readonly status: "queued" | "running" | "completed" | "failed";
  readonly estimatedDurationSeconds?: number;
}

/**
 * Vulnerability finding.
 */
export interface ArgosXFinding {
  readonly id: string;
  readonly severity: "critical" | "high" | "medium" | "low" | "info";
  readonly category: "security" | "functionality" | "ux" | "accessibility" | "performance";
  readonly title: string;
  readonly description: string;
  readonly location: string;
  readonly evidence?: {
    readonly screenshotUrl?: string;
    readonly reproSteps?: string[];
    readonly pocUrl?: string;
  };
  readonly fixPrompt?: string;
  readonly cweId?: string;
  readonly cvssScore?: number;
}

/**
 * Complete scan result.
 */
export interface ScanResult {
  readonly cycleId: string;
  readonly url: string;
  readonly vibeScore: number;
  readonly verdict: "green" | "amber" | "red";
  readonly startedAt: string;
  readonly completedAt: string;
  readonly durationSeconds: number;
  readonly findings: ArgosXFinding[];
  readonly summary: {
    readonly critical: number;
    readonly high: number;
    readonly medium: number;
    readonly low: number;
    readonly info: number;
  };
  readonly dimensions: {
    readonly security: number;
    readonly functionality: number;
    readonly ux: number;
    readonly accessibility: number;
    readonly performance: number;
  };
}

/**
 * Fix prompt for a finding.
 */
export interface FindingPOC {
  readonly findingId: string;
  readonly evidence: {
    readonly screenshotUrl?: string;
    readonly reproSteps: string[];
    readonly pocUrl?: string;
  };
  readonly fixPrompt: string;
  readonly fixCodeExample?: string;
}

/**
 * Trust badge data for embedding.
 */
export interface TrustBadge {
  readonly vibeScore: number;
  readonly verdict: "green" | "amber" | "red";
  readonly scannedAt: string;
  readonly url: string;
  readonly badgeUrl: string;
}

/**
 * Generic ArgosX API response.
 */
export interface ArgosXResponse<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
}