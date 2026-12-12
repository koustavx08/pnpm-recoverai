/**
 * @recoverai/integrations/argosx
 *
 * ArgosX independent security testing integration for AI-built applications.
 * Provides automated security, functionality, UX, accessibility, and performance testing
 * with a unified VibeScore, fix prompts, and CI/CD integration.
 *
 * Features:
 * - Free deep scans (public surface)
 * - Pro AI scans (authenticated workflows)
 * - Human-reviewed scans (manual verification)
 * - VibeScore across 5 dimensions
 * - One-click fix prompts for AI coding tools
 * - MCP server for in-editor scanning
 * - GitHub Action for CI/CD
 * - Trust badge for websites
 *
 * @see https://getargosx.com
 * @see https://getargosx.com/mcp
 * @see https://getargosx.com/enterprise
 */
export * from "./argosx-types.js";
export * from "./argosx-client.js";
export { createArgosXClient } from "./argosx-client.js";