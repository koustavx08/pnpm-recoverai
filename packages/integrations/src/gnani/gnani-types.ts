/**
 * Configuration for Gnani.ai Voice AI platform.
 */
export interface GnaniConfig {
  readonly apiKey: string;
  readonly baseUrl?: string;
}

/**
 * Supported languages for Gnani TTS/STT.
 */
export type GnaniLanguage =
  | "hi-IN"
  | "en-IN"
  | "ta-IN"
  | "te-IN"
  | "kn-IN"
  | "ml-IN"
  | "bn-IN"
  | "gu-IN"
  | "mr-IN"
  | "pa-guru-IN"
  | "ur-IN"
  | "en-US"
  | "en-GB"
  | "en-SG";

/**
 * TTS Models available.
 */
export type GnaniTTSModel = "timbre-v3.0" | "timbre-v2.5";

/**
 * STT Models available.
 */
export type GnaniSTTModel = "prisma-v3.0" | "prisma-v2.5";

/**
 * TTS Voices available.
 */
export type GnaniVoice =
  | "Shivani"
  | "Pranav"
  | "Aarav"
  | "Aditi"
  | "Rajesh"
  | "Priya"
  | "Vikram"
  | "Neha"
  | "Arjun"
  | "Kavya"
  | "Rohan"
  | "Ananya"
  | "Karan"
  | "Meera"
  | "Dev"
  | "Isha"
  | "Neil"
  | "Riya"
  | "Aryan"
  | "Sana"
  | "Om"
  | "Tara"
  | "Vivaan"
  | "Zara";

/**
 * TTS Request options.
 */
export interface TTSRequest {
  readonly text: string;
  readonly voice: GnaniVoice;
  readonly model: GnaniTTSModel;
  readonly language: GnaniLanguage;
  readonly speed?: number;
  readonly audioConfig?: {
    readonly sampleRate?: number;
    readonly encoding?: "linear_pcm" | "mp3" | "ogg_opus" | "mulaw" | "alaw";
    readonly container?: "wav" | "raw";
  };
}

/**
 * TTS Response.
 */
export interface TTSResponse {
  readonly audio: Buffer | Uint8Array;
  readonly contentType: string;
  readonly durationMs?: number;
}

/**
 * STT Request options.
 */
export interface STTRequest {
  readonly audio: Buffer | Uint8Array | ReadableStream;
  readonly model?: GnaniSTTModel;
  readonly languageCode?: GnaniLanguage | "indic-auto";
  readonly enableDiarization?: boolean;
  readonly enablePunctuation?: boolean;
}

/**
 * STT Response.
 */
export interface STTResponse {
  readonly transcript: string;
  readonly language?: string;
  readonly confidence?: number;
  readonly segments?: readonly {
    readonly text: string;
    readonly startMs: number;
    readonly endMs: number;
    readonly speaker?: string;
  }[];
}

/**
 * Voice Agent configuration.
 */
export interface VoiceAgentConfig {
  readonly agentId: string;
  readonly name: string;
  readonly language: GnaniLanguage;
  readonly ttsVoice: GnaniVoice;
  readonly sttModel: GnaniSTTModel;
  readonly welcomeMessage?: string;
  readonly fallbackMessage?: string;
}

/**
 * Voice Call request.
 */
export interface VoiceCallRequest {
  readonly to: string;
  readonly agentId: string;
  readonly metadata?: Record<string, string>;
  readonly webhookUrl?: string;
}

/**
 * Voice Call response.
 */
export interface VoiceCallResponse {
  readonly callId: string;
  readonly status: "initiated" | "ringing" | "answered" | "completed" | "failed";
  readonly recordingUrl?: string;
  readonly transcript?: string;
}

/**
 * Generic Gnani API response.
 */
export interface GnaniResponse<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
}