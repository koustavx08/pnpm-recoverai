/**
 * @recoverai/integrations/fueler
 *
 * Fueler proof of work portfolio integration.
 * Showcase projects, build custom portfolios, track analytics, and submit to hiring assignments.
 * Replaces resumes with verified work samples.
 *
 * Features:
 * - Rich project publishing with case studies, metrics, media
 * - Custom niche portfolios (fueler.io/username/slug)
 * - Analytics dashboard (views, referrers, skill breakdown)
 * - Hiring assignment submissions with status tracking
 * - Fueler Pro: pinned projects, custom domain, testimonials
 * - Markdown export for GitHub READMEs
 *
 * @see https://fueler.io
 * @see https://fueler.io/developer
 */
export * from "./fueler-types.js";
export * from "./fueler-client.js";
export { createFuelerClient } from "./fueler-client.js";