import { api, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { AiChatResponse, AiHistoryItem, AiTranscribeResponse } from "./types";

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Could not read recorded audio."));
    reader.readAsDataURL(blob);
  });

export const ledgerlyAiApi = {
  chat: (message: string, history: AiHistoryItem[]) =>
    unwrap(
      api.post<ApiResponse<AiChatResponse>>("/ai/chat", {
        message,
        history: history.slice(-12),
      }),
    ),

  transcribe: async (blob: Blob, signal?: AbortSignal): Promise<AiTranscribeResponse> => {
    const audioBase64 = await blobToBase64(blob);
    const mimeType = blob.type || "audio/webm";
    return unwrap(
      api.post<ApiResponse<AiTranscribeResponse>>(
        "/ai/transcribe",
        { audioBase64, mimeType },
        { signal },
      ),
    );
  },
};
