import type {
  AdaptionConfig,
  CreateDatasetRequest,
  TrainModelRequest,
  EvaluateModelRequest,
  AdaptionDataset,
  AdaptionModel,
  AdaptionEvaluation,
  AdaptionResponse,
} from "./adaption-types.js";

/**
 * Adaption API client for custom model training and dataset management.
 * 
 * Integrates with Adaption's full-stack platform for:
 * - Adaptive Data (Improve, Invent, Expand datasets)
 * - AutoScientist (custom model training)
 * - Visualize (data inspection)
 */
export class AdaptionClient {
  readonly name = "adaption";
  private readonly config: AdaptionConfig;
  private readonly baseUrl: string;

  constructor(config: AdaptionConfig) {
    this.config = config;
    this.baseUrl = config.baseUrl ?? "https://api.adaptionlabs.ai/v1";
  }

  private async fetchRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<AdaptionResponse<T>> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.config.apiKey}`,
        ...options.headers,
      },
    });

    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
    };

    if (!response.ok) {
      return {
        success: false,
        error: data.error ?? `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    return { success: true, data: data as T };
  }

  /**
   * Create a new dataset using Adaption's Invent a Dataset or Adaptive Data.
   */
  async createDataset(request: CreateDatasetRequest): Promise<AdaptionDataset> {
    const response = await this.fetchRequest<AdaptionDataset>("/datasets", {
      method: "POST",
      body: JSON.stringify(request),
    });

    if (!response.success || !response.data) {
      throw new Error(`Failed to create dataset: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Get dataset by ID.
   */
  async getDataset(datasetId: string): Promise<AdaptionDataset> {
    const response = await this.fetchRequest<AdaptionDataset>(`/datasets/${datasetId}`);

    if (!response.success || !response.data) {
      throw new Error(`Failed to get dataset: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Train a custom model using AutoScientist.
   */
  async trainModel(request: TrainModelRequest): Promise<AdaptionModel> {
    const response = await this.fetchRequest<AdaptionModel>("/models", {
      method: "POST",
      body: JSON.stringify(request),
    });

    if (!response.success || !response.data) {
      throw new Error(`Failed to train model: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Get model by ID.
   */
  async getModel(modelId: string): Promise<AdaptionModel> {
    const response = await this.fetchRequest<AdaptionModel>(`/models/${modelId}`);

    if (!response.success || !response.data) {
      throw new Error(`Failed to get model: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Evaluate a trained model.
   */
  async evaluateModel(request: EvaluateModelRequest): Promise<AdaptionEvaluation> {
    const response = await this.fetchRequest<AdaptionEvaluation>(`/models/${request.modelId}/evaluate`, {
      method: "POST",
      body: JSON.stringify({
        testData: request.testData,
        metrics: request.metrics,
      }),
    });

    if (!response.success || !response.data) {
      throw new Error(`Failed to evaluate model: ${response.error}`);
    }

    return response.data;
  }

  /**
   * Export model checkpoint (returns download URL for .safetensors).
   */
  async exportModel(modelId: string): Promise<{ checkpointUrl: string }> {
    const response = await this.fetchRequest<{ checkpointUrl: string }>(`/models/${modelId}/export`, {
      method: "POST",
    });

    if (!response.success || !response.data) {
      throw new Error(`Failed to export model: ${response.error}`);
    }

    return response.data;
  }

  /**
   * List all datasets.
   */
  async listDatasets(): Promise<AdaptionDataset[]> {
    const response = await this.fetchRequest<AdaptionDataset[]>("/datasets");

    if (!response.success || !response.data) {
      throw new Error(`Failed to list datasets: ${response.error}`);
    }

    return response.data;
  }

  /**
   * List all models.
   */
  async listModels(): Promise<AdaptionModel[]> {
    const response = await this.fetchRequest<AdaptionModel[]>("/models");

    if (!response.success || !response.data) {
      throw new Error(`Failed to list models: ${response.error}`);
    }

    return response.data;
  }
}

/**
 * Create a configured Adaption client from environment variables.
 */
export function createAdaptionClient(): AdaptionClient {
  const apiKey = process.env.ADAPTION_API_KEY;
  if (!apiKey) {
    throw new Error("ADAPTION_API_KEY environment variable is required");
  }

  return new AdaptionClient({ apiKey });
}