/**
 * @recoverai/integrations
 *
 * Vendor-agnostic PaymentProvider / RecoveryActionProvider / AIModelProvider
 * abstractions, plus a deterministic simulator implementation that requires
 * no real merchant or payment credentials, real Razorpay/SMTP/Twilio
 * implementations (none wired into RecoveryPipeline — see each class's own
 * doc comment for its simulation-only boundary), and one real AI model
 * provider (Anthropic).
 *
 * Partner Integrations (HackOdisha 6.0):
 * - Adaption: Custom model training & dataset optimization (adaptionlabs.ai)
 * - Gnani.ai: Voice AI - TTS, STT, Voice Agents (gnani.ai)
 * - ArgosX: Independent security testing for AI-built apps (getargosx.com)
 * - Fueler: Proof of work portfolio platform (fueler.io)
 */
export * from "./interfaces/index.js";
export * from "./simulator/index.js";
export * from "./razorpay/index.js";
export * from "./notifications/index.js";
export * from "./ai/index.js";
export * from "./adaption/index.js";
export * from "./gnani/index.js";
export * from "./argosx/index.js";
export * from "./fueler/index.js";
