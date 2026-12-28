"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";

import { getApiError } from "@/lib/errors";

import { ledgerlyAiApi } from "./api";
import type { VoiceStatus } from "./types";

const BAR_COUNT = 16;

interface UseVoiceToTextOptions {
  onTranscript: (text: string) => void;
}

export function useVoiceToText({ onTranscript }: UseVoiceToTextOptions) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(BAR_COUNT).fill(0.12));
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const cancelledRef = useRef(false);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const releaseHardware = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }
    setLevels(Array(BAR_COUNT).fill(0.12));
  }, []);

  const cancelTranscription = useCallback(() => {
    cancelledRef.current = true;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    releaseHardware();
    setStatus("idle");
    setElapsed(0);
  }, [releaseHardware]);

  const transcribeBlob = useCallback(
    async (blob: Blob) => {
      if (cancelledRef.current) {
        setStatus("idle");
        return;
      }

      if (blob.size < 256) {
        setStatus("idle");
        setError("Recording was too short. Please try speaking again.");
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setStatus("transcribing");
      setError(null);

      try {
        const result = await ledgerlyAiApi.transcribe(blob, controller.signal);
        if (cancelledRef.current || controller.signal.aborted) return;

        const text = result.text.trim();
        if (!text) {
          setError("Could not hear clear speech. Please try again.");
        } else {
          onTranscriptRef.current(text);
        }
      } catch (err) {
        if (cancelledRef.current || axios.isCancel(err) || (err as { name?: string })?.name === "CanceledError") {
          return;
        }
        const apiErr = getApiError(err);
        if (apiErr.code === "AI_NOT_CONFIGURED") {
          setError("Voice-to-text is not configured yet. Add GEMINI_API_KEY in backend .env.");
        } else {
          setError(apiErr.message || "Could not convert speech to text. Please try again.");
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        if (!cancelledRef.current) {
          setStatus("idle");
        }
      }
    },
    [],
  );

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      releaseHardware();
      setStatus("idle");
    }
  }, [releaseHardware]);

  const startRecording = useCallback(async () => {
    setError(null);
    cancelledRef.current = false;

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Microphone access is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        const step = Math.max(1, Math.floor(dataArray.length / BAR_COUNT));
        const next: number[] = [];
        for (let i = 0; i < BAR_COUNT; i++) {
          const val = dataArray[(i * step) % dataArray.length] ?? 0;
          const normalized = Math.min(1, Math.max(0.12, Math.pow(val / 255, 0.8)));
          next.push(normalized);
        }
        setLevels(next);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        releaseHardware();
        void transcribeBlob(blob);
      };

      recorder.start();
      setElapsed(0);
      setStatus("recording");

      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      releaseHardware();
      setStatus("idle");
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setError("Microphone permission was denied. Allow mic access in Chrome to use voice.");
      } else {
        setError("Could not access the microphone. Check your device and try again.");
      }
    }
  }, [releaseHardware, transcribeBlob]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      abortRef.current?.abort();
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      releaseHardware();
    };
  }, [releaseHardware]);

  return {
    status,
    elapsed,
    levels,
    error,
    clearError: () => setError(null),
    startRecording,
    stopRecording,
    cancelTranscription,
  };
}
