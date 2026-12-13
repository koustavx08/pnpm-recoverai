import type {
  ArgosXConfig,
  ScanRequest,
  ScanResponse,
  ScanResult,
  FindingPOC,
  TrustBadge,
  ArgosXFinding,
  ArgosXResponse,
  ScanMode,
} from "./argosx-types.js";

/**
 * ArgosX security testing client for AI-built applications.
 * 
 * Provides independent security testing with:
 * - Automated AI-driven scans (security, functionality, UX, accessibility, performance)
 * - Human-reviewed verification
 * - VibeScore (unified quality score)
 * - Fix prompts for each finding
 * - MCP server integration for AI coding tools
 * - GitHub Action for CI/CD
 * 
 * @see https://getargosx.com
 * @see https://getargosx.com/mcp
 */
export class ArgosXClient {
  readonly name = "argosx";
  private readonly config: ArgosXConfig;
  private readonly baseUrl: string;

  constructor(config: ArgosXConfig = {}) {
    this.config = config;
    this.baseUrl = config.baseUrl ?? "https://api.getargosx.com/v1";
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ArgosXResponse<T>> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (this.config.apiKey) {
      headers["Authorization"] = `Bearer ${this.config.apiKey}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
      detail?: string;
    };

    if (!response.ok) {
      return {
        success: false,
        error: data.error ?? data.detail ?? `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    return { success: true, data: data as T };
  }

  /**
   * Start a security scan of a deployed web application.
   * 
   * @param request - Scan configuration including URL, mode, and optional test login
   * @returns Cycle ID to poll for results
   * 
   * @example
   * ```typescript
   * const scan = await argosx.startScan({
   *   url: "https://my-app.vercel.app",
   *   mode: "pro",
   *   testLogin: { username: "test@example.com", password: "test123" }
   * });
   * // Poll with getScanResult(scan.cycleId)
   * ```
   */
  async startScan(request: ScanRequest): Promise<ScanResponse> {
    const body = {
      url: request.url,
      mode: request.mode ?? "free",
      campaign: request.campaign ?? "recoverai-hackathon",
      ...(request.testLogin && { test_login: request.testLogin }),
    };

    const response = await this.request<ScanResponse>("/scans", {
      method: "POST",
      body: JSON.stringify(body),
    });

    if (!response.success || !response.data) {
      throw new Error(`Failed to start scan: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Poll for scan result.
   * 
   * @param cycleId - The cycle ID returned by startScan
   * @returns Complete scan result with findings and VibeScore
   */
  async getScanResult(cycleId: string): Promise<ScanResult> {
    const response = await this.request<ScanResult>(`/scans/${cycleId}`);

    if (!response.success || !response.data) {
      throw new Error(`Failed to get scan result: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Start a scan and wait for completion (convenience method).
   * 
   * @param request - Scan configuration
   * @param pollIntervalMs - How often to poll (default: 10000ms)
   * @param timeoutMs - Max time to wait (default: 300000ms / 5min)
   */
  async scanAndWait(
    request: ScanRequest,
    pollIntervalMs = 10000,
    timeoutMs = 300000
  ): Promise<ScanResult> {
    const scan = await this.startScan(request);
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const result = await this.getScanResult(scan.cycleId);

      if (result.verdict) {
        return result;
      }

      await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(`Scan timed out after ${timeoutMs}ms`);
  }

  /**
   * Get evidence and fix prompt for a specific finding.
   */
  async getFindingPOC(findingId: string): Promise<FindingPOC> {
    const response = await this.request<FindingPOC>(`/findings/${findingId}/poc`);

    if (!response.success || !response.data) {
      throw new Error(`Failed to get finding POC: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Get trust badge for embedding on website.
   */
  async getTrustBadge(cycleId: string): Promise<TrustBadge> {
    const response = await this.request<TrustBadge>(`/scans/${cycleId}/badge`);

    if (!response.success || !response.data) {
      throw new Error(`Failed to get trust badge: ${response.error}`);
    }

    return response.data;
  }

  /**
   * List recent scans.
   */
  async listScans(limit = 20): Promise<ScanResult[]> {
    const response = await this.request<ScanResult[]>(`/scans?limit=${limit}`);

    if (!response.success || !response.data) {
      throw new Error(`Failed to list scans: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Get scan summary statistics.
   */
  async getScanStats(): Promise<{
    totalScans: number;
    averageVibeScore: number;
    commonFindings: { category: string; count: number }[];
  }> {
    const response = await this.request<{
      totalScans: number;
      averageVibeScore: number;
      commonFindings: { category: string; count: number }[];
    }>("/stats");

    if (!response.success || !response.data) {
      throw new Error(`Failed to get stats: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Generate a fix prompt for a finding that can be pasted into an AI coding tool.
   */
  async generateFixPrompt(finding: ArgosXFinding): Promise<string> {
    const poc = await this.getFindingPOC(finding.id);
    return poc.fixPrompt;
  }
}

/**
 * Create a configured ArgosX client from environment variables.
 */
export function createArgosXClient(): ArgosXClient {
  const apiKey = process.env.ARGOSX_API_KEY;
  return new ArgosXClient({ apiKey });
}