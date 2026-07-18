export type ImageUsage = "reference-sheet" | "background" | "portrait" | "victory";

export type ImageRequest = {
  assetId: string;
  prompt: string;
  referenceAssetIds: readonly string[];
  usage: ImageUsage;
  background: "transparent" | "environment";
  aspectRatio: string;
};

export type ImageResult = {
  bytes: Uint8Array;
  mimeType: "image/png" | "image/webp";
  provider: string;
  model: string;
  revisedPrompt?: string;
};

export interface ImageProvider {
  generate(request: ImageRequest, signal: AbortSignal): Promise<ImageResult>;
}

export class ImageProviderUnavailableError extends Error {
  constructor(provider: string) {
    super(`${provider} image generation is not configured; use the verified cached or code-native fallback`);
    this.name = "ImageProviderUnavailableError";
  }
}

export type ImageFallback = {
  kind: "cached" | "code-native";
  assetId: string;
  path?: string;
};

/** A provider-independent fallback boundary; missing artwork is never fatal to gameplay. */
export async function generateOrFallback(
  provider: ImageProvider | null,
  request: ImageRequest,
  fallback: ImageFallback,
  signal: AbortSignal,
): Promise<{ kind: "generated"; image: ImageResult } | { kind: "fallback"; fallback: ImageFallback }> {
  if (provider === null) {
    return { kind: "fallback", fallback };
  }

  try {
    return { kind: "generated", image: await provider.generate(request, signal) };
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    return { kind: "fallback", fallback };
  }
}

