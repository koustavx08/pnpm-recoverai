import type { ZodType } from "zod";

/**
 * Configuration for Adaption AI platform.
 */
export interface AdaptionConfig {
  readonly apiKey: string;
  readonly baseUrl?: string;
}

/**
 * Request to create a custom dataset on Adaption.
 */
export interface CreateDatasetRequest {
  readonly name: string;
  readonly description: string;
  readonly useCase: string;
  readonly seedData?: readonly unknown[];
  readonly targetLanguage?: string;
}

/**
 * Request to train a custom model with AutoScientist.
 */
export interface TrainModelRequest {
  readonly datasetId: string;
  readonly objective: string;
  readonly baseModel?: string;
  readonly trainingConfig?: {
    readonly epochs?: number;
    readonly batchSize?: number;
    readonly learningRate?: number;
  };
}

/**
 * Request to evaluate a model.
 */
export interface EvaluateModelRequest {
  readonly modelId: string;
  readonly testData: readonly unknown[];
  readonly metrics?: readonly string[];
}

/**
 * Adaption dataset response.
 */
export interface AdaptionDataset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly status: "creating" | "ready" | "failed";
  readonly createdAt: string;
  readonly rowCount: number;
}

/**
 * Adaption model response.
 */
export interface AdaptionModel {
  readonly id: string;
  readonly name: string;
  readonly baseModel: string;
  readonly status: "training" | "ready" | "failed";
  readonly metrics?: Record<string, number>;
  readonly createdAt: string;
  readonly checkpointUrl?: string;
}

/**
 * Adaption evaluation result.
 */
export interface AdaptionEvaluation {
  readonly modelId: string;
  readonly metrics: Record<string, number>;
  readonly improved: boolean;
  readonly baselineMetrics?: Record<string, number>;
}

/**
 * Generic Adaption API response.
 */
export interface AdaptionResponse<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
}