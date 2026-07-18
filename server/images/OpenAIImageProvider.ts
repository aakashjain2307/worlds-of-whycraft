import {
  ImageProviderUnavailableError,
  type ImageProvider,
  type ImageRequest,
  type ImageResult,
} from "./ImageProvider.js";

export type OpenAIImageTransport = (
  request: ImageRequest,
  options: { apiKey: string; model: string; signal: AbortSignal },
) => Promise<Omit<ImageResult, "provider" | "model">>;

export type OpenAIImageProviderOptions = {
  apiKey?: string;
  model?: string;
  /** Inject the OpenAI Images transport at the deployment boundary. */
  transport?: OpenAIImageTransport;
};

/**
 * Credential-free-by-default provider seam. The offline MVP never instantiates a
 * network transport; a deployment can inject the official OpenAI Images client.
 */
export class OpenAIImageProvider implements ImageProvider {
  readonly #apiKey?: string;
  readonly #model: string;
  readonly #transport?: OpenAIImageTransport;

  constructor(options: OpenAIImageProviderOptions = {}) {
    this.#apiKey = options.apiKey;
    this.#model = options.model ?? "gpt-image-1";
    this.#transport = options.transport;
  }

  get configured(): boolean {
    return Boolean(this.#apiKey && this.#transport);
  }

  async generate(request: ImageRequest, signal: AbortSignal): Promise<ImageResult> {
    if (!this.#apiKey || !this.#transport) {
      throw new ImageProviderUnavailableError("OpenAI");
    }
    const result = await this.#transport(request, {
      apiKey: this.#apiKey,
      model: this.#model,
      signal,
    });
    return { ...result, provider: "openai", model: this.#model };
  }
}

