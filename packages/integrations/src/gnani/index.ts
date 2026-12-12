/**
 * @recoverai/integrations/gnani
 *
 * Gnani.ai Voice AI integration for Text-to-Speech, Speech-to-Text, and Voice Agents.
 * Supports Indian languages (Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Gujarati, Marathi, Punjabi, Urdu)
 * and English variants (Indian, US, UK, Singapore).
 *
 * Features:
 * - TTS: REST, SSE Streaming, WebSocket Realtime
 * - STT: REST, WebSocket Streaming, Batch Jobs
 * - Voice Agents: Automated call handling with webhooks
 *
 * @see https://docs.gnani.ai
 * @see https://api.vachana.ai
 */
export * from "./gnani-types.js";
export * from "./gnani-client.js";
export { createGnaniClient } from "./gnani-client.js";