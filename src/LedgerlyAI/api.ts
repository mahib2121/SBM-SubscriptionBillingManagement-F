import { api, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { AiChatResponse, AiHistoryItem, AiPublicChatResponse, AiTranscribeResponse } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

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

  /**
   * Uses plain fetch so unauthenticated landing-page visitors never trigger the
   * dashboard axios interceptor's 401 refresh-and-redirect flow.
   */
  publicChat: async (
    message: string,
    history: AiHistoryItem[],
    faqId?: string,
  ): Promise<AiPublicChatResponse> => {
    const res = await fetch(`${API_BASE}/ai/public-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history: history.slice(-4).map((item) => ({
          role: item.role,
          content: item.content.slice(0, 400),
        })),
        ...(faqId ? { faqId } : {}),
      }),
    });

    const json = (await res.json().catch(() => ({}))) as Partial<ApiResponse<AiPublicChatResponse>> & {
      code?: string;
      message?: string;
      error?: { code?: string; message?: string };
    };

    if (!res.ok || !json.data) {
      const err = new Error(
        json.error?.message || json.message || "Could not get a response right now. Please try again.",
      ) as Error & { code?: string };
      err.code = json.error?.code || json.code;
      throw err;
    }

    return json.data;
  },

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
