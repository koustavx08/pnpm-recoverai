import type {
  GnaniConfig,
  TTSRequest,
  TTSResponse,
  STTRequest,
  STTResponse,
  VoiceAgentConfig,
  VoiceCallRequest,
  VoiceCallResponse,
  GnaniResponse,
  GnaniLanguage,
  GnaniVoice,
  GnaniTTSModel,
  GnaniSTTModel,
} from "./gnani-types.js";

/**
 * Gnani.ai Voice AI client for Text-to-Speech, Speech-to-Text, and Voice Agents.
 * 
 * Integrates with Gnani's Vachana API for:
 * - TTS (REST, SSE streaming, WebSocket realtime)
 * - STT (REST, WebSocket streaming, Batch)
 * - Voice Agents (Agent API for call automation)
 * 
 * @see https://docs.gnani.ai
 * @see https://api.vachana.ai
 */
export class GnaniClient {
  readonly name = "gnani";
  private readonly config: GnaniConfig;
  private readonly baseUrl: string;

  constructor(config: GnaniConfig) {
    this.config = config;
    this.baseUrl = config.baseUrl ?? "https://api.vachana.ai";
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<GnaniResponse<T>> {
    const headers: Record<string, string> = {
      "X-API-Key-ID": this.config.apiKey,
      ...(options.headers as Record<string, string>),
    };

    // Don't set Content-Type for FormData
    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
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

  // ========== TEXT-TO-SPEECH ==========

  /**
   * Synthesize speech via REST (returns complete audio file).
   */
  async synthesizeTTS(request: TTSRequest): Promise<TTSResponse> {
    const response = await fetch(`${this.baseUrl}/api/v1/tts/inference`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key-ID": this.config.apiKey,
      },
      body: JSON.stringify({
        text: request.text,
        voice: request.voice,
        model: request.model,
        language: request.language,
        speed: request.speed,
        audio_config: request.audioConfig ?? {
          sample_rate: 48000,
          encoding: "linear_pcm",
          container: "wav",
        },
      }),
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => ({}))) as {
        error?: string;
        detail?: string;
      };
      throw new Error(`TTS synthesis failed: ${error.error ?? error.detail ?? response.statusText}`);
    }

    const audioBuffer = await response.arrayBuffer();
    return {
      audio: Buffer.from(audioBuffer),
      contentType: response.headers.get("content-type") ?? "audio/wav",
    };
  }

  /**
   * Synthesize speech via SSE streaming (progressive playback).
   * Returns an async generator of audio chunks.
   */
  async *synthesizeTTSStream(request: TTSRequest): AsyncGenerator<{ audio: Uint8Array; isFinal: boolean }> {
    const response = await fetch(`${this.baseUrl}/api/v1/tts/sse`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key-ID": this.config.apiKey,
        "Accept": "text/event-stream",
      },
      body: JSON.stringify({
        text: request.text,
        voice: request.voice,
        model: request.model,
        language: request.language,
        speed: request.speed,
        audio_config: request.audioConfig ?? {
          sample_rate: 48000,
          container: "wav",
        },
      }),
    });

    if (!response.ok || !response.body) {
      throw new Error(`TTS stream failed: ${response.statusText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("event: ")) continue;
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") {
              yield { audio: new Uint8Array(0), isFinal: true };
              return;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.audio) {
                const audioBytes = Uint8Array.from(atob(parsed.audio), c => c.charCodeAt(0));
                yield { audio: audioBytes, isFinal: parsed.is_final ?? false };
              }
            } catch {
              // Ignore parse errors for non-JSON lines
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Synthesize speech via WebSocket (lowest latency for conversational agents).
   */
  async synthesizeTTSRealtime(
    request: TTSRequest,
    onAudio: (audio: Uint8Array, isFinal: boolean) => void
  ): Promise<WebSocket> {
    const ws = new WebSocket(`${this.baseUrl.replace("https://", "wss://")}/api/v1/tts`, {
      headers: {
        "X-API-Key-ID": this.config.apiKey,
      },
    });

    return new Promise((resolve, reject) => {
      ws.onopen = () => {
        ws.send(JSON.stringify({
          text: request.text,
          voice: request.voice,
          model: request.model,
          language: request.language,
          speed: request.speed,
          audio_config: request.audioConfig ?? {
            sample_rate: 48000,
            container: "wav",
          },
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string);
          if (data.audio) {
            const audioBytes = Uint8Array.from(atob(data.audio), c => c.charCodeAt(0));
            onAudio(audioBytes, data.is_final ?? false);
          }
        } catch {
          // Ignore non-audio messages
        }
      };

      ws.onerror = (error) => reject(error);
      ws.onclose = () => resolve(ws);

      // Send initial message after connection
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            text: request.text,
            voice: request.voice,
            model: request.model,
            language: request.language,
          }));
        }
      }, 100);
    });
  }

  // ========== SPEECH-TO-TEXT ==========

  /**
   * Transcribe audio via REST (for files up to 30s).
   */
  async transcribeSTT(request: STTRequest): Promise<STTResponse> {
    const formData = new FormData();

    if (request.audio instanceof Buffer || request.audio instanceof Uint8Array) {
      const blob = new Blob([request.audio], { type: "audio/wav" });
      formData.append("audio_file", blob, "audio.wav");
    } else {
      formData.append("audio_file", request.audio, "audio.wav");
    }

    formData.append("model", request.model ?? "prisma-v3.0");
    formData.append("language_code", request.languageCode ?? "indic-auto");

    if (request.enableDiarization) {
      formData.append("enable_diarization", "true");
    }
    if (request.enablePunctuation) {
      formData.append("enable_punctuation", "true");
    }

    const response = await fetch(`${this.baseUrl}/stt/v3`, {
      method: "POST",
      headers: {
        "X-API-Key-ID": this.config.apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => ({}))) as {
        error?: string;
        detail?: string;
      };
      throw new Error(`STT transcription failed: ${error.error ?? error.detail ?? response.statusText}`);
    }

    const data = (await response.json()) as {
      transcript?: string;
      text?: string;
      language?: string;
      confidence?: number;
      segments?: readonly { readonly text: string; readonly startMs: number; readonly endMs: number; readonly speaker?: string }[];
    };
    return {
      transcript: data.transcript ?? data.text ?? "",
      language: data.language,
      confidence: data.confidence,
      segments: data.segments,
    };
  }

  /**
   * Start a batch transcription job for long audio files.
   */
  async startBatchTranscription(
    audioFiles: readonly { buffer: Buffer | Uint8Array; filename: string }[],
    options?: { model?: GnaniSTTModel; languageCode?: GnaniLanguage }
  ): Promise<{ jobId: string }> {
    const formData = new FormData();

    for (const file of audioFiles) {
      const blob = new Blob([file.buffer], { type: "audio/wav" });
      formData.append("audio_files", blob, file.filename);
    }

    formData.append("model", options?.model ?? "prisma-v3.0");
    formData.append("language_code", options?.languageCode ?? "indic-auto");

    const response = await fetch(`${this.baseUrl}/stt/v3/batch/jobs`, {
      method: "POST",
      headers: {
        "X-API-Key-ID": this.config.apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => ({}))) as {
        error?: string;
        detail?: string;
      };
      throw new Error(`Batch transcription failed: ${error.error ?? error.detail ?? response.statusText}`);
    }

    return (await response.json()) as { jobId: string };
  }

  /**
   * Get batch transcription job status and results.
   */
  async getBatchTranscription(jobId: string): Promise<{ status: string; results?: STTResponse[] }> {
    const response = await fetch(`${this.baseUrl}/stt/v3/batch/jobs/${jobId}`, {
      headers: {
        "X-API-Key-ID": this.config.apiKey,
      },
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => ({}))) as {
        error?: string;
        detail?: string;
      };
      throw new Error(`Failed to get batch job: ${error.error ?? error.detail ?? response.statusText}`);
    }

    return (await response.json()) as { status: string; results?: STTResponse[] };
  }

  // ========== VOICE AGENTS ==========

  /**
   * Create a voice agent.
   */
  async createVoiceAgent(config: VoiceAgentConfig): Promise<VoiceAgentConfig> {
    const response = await this.request<VoiceAgentConfig>("/agents", {
      method: "POST",
      body: JSON.stringify(config),
    });

    if (!response.success || !response.data) {
      throw new Error(`Failed to create voice agent: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Initiate a voice call using an agent.
   */
  async initiateVoiceCall(request: VoiceCallRequest): Promise<VoiceCallResponse> {
    const response = await this.request<VoiceCallResponse>("/calls", {
      method: "POST",
      body: JSON.stringify(request),
    });

    if (!response.success || !response.data) {
      throw new Error(`Failed to initiate voice call: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Get call details and recording.
   */
  async getCall(callId: string): Promise<VoiceCallResponse & { recordingUrl?: string; transcript?: string }> {
    const response = await this.request<VoiceCallResponse & { recordingUrl?: string; transcript?: string }>(
      `/calls/${callId}`
    );

    if (!response.success || !response.data) {
      throw new Error(`Failed to get call: ${response.error}`);
    }

    return response.data;
  }

  // ========== UTILITY METHODS ==========

  /**
   * Get available TTS voices for a model.
   */
  async getAvailableVoices(model: GnaniTTSModel): Promise<GnaniVoice[]> {
    const response = await this.request<{ voices: GnaniVoice[] }>(`/tts/voices?model=${model}`);
    return response.data?.voices ?? [];
  }

  /**
   * Get supported languages.
   */
  async getSupportedLanguages(): Promise<GnaniLanguage[]> {
    const response = await this.request<{ languages: GnaniLanguage[] }>("/languages");
    return response.data?.languages ?? [
      "hi-IN", "en-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN",
      "bn-IN", "gu-IN", "mr-IN", "pa-guru-IN", "ur-IN",
      "en-US", "en-GB", "en-SG"
    ];
  }
}

/**
 * Create a configured Gnani client from environment variables.
 */
export function createGnaniClient(): GnaniClient {
  const apiKey = process.env.GNANI_API_KEY;
  if (!apiKey) {
    throw new Error("GNANI_API_KEY environment variable is required");
  }

  return new GnaniClient({ apiKey });
}