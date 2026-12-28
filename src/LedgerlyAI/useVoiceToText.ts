"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { VoiceStatus } from "./types";

const BAR_COUNT = 16;

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface UseVoiceToTextOptions {
  onTranscript: (text: string) => void;
  lang?: string;
}

function getSpeechErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was denied. Allow mic access in your browser to use voice.";
    case "audio-capture":
      return "No microphone was found. Check your device and try again.";
    case "network":
      return "Browser speech recognition hit a network error. Please try again.";
    case "no-speech":
      return "Could not hear clear speech. Please try again.";
    default:
      return "Could not convert speech to text. Please try again.";
  }
}

export function useVoiceToText({ onTranscript, lang = "en-US" }: UseVoiceToTextOptions) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(BAR_COUNT).fill(0.12));
  const [liveTranscript, setLiveTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelledRef = useRef(false);
  const hadErrorRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const interimTranscriptRef = useRef("");
  const onTranscriptRef = useRef(onTranscript);
  const langRef = useRef(lang);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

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

  const resetTranscriptBuffers = useCallback(() => {
    finalTranscriptRef.current = "";
    interimTranscriptRef.current = "";
    setLiveTranscript("");
  }, []);

  const cancelTranscription = useCallback(() => {
    cancelledRef.current = true;
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // Ignore if already stopped
      }
    }
    releaseHardware();
    resetTranscriptBuffers();
    setStatus("idle");
    setElapsed(0);
  }, [releaseHardware, resetTranscriptBuffers]);

  const stopRecording = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        recognitionRef.current = null;
        releaseHardware();
        setStatus("idle");
      }
    } else {
      releaseHardware();
      setStatus("idle");
    }
  }, [releaseHardware]);

  const startVisualizer = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (cancelledRef.current || !recognitionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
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
    } catch {
      // Visualizer is optional; SpeechRecognition still handles mic capture & errors.
    }
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);
    cancelledRef.current = false;
    hadErrorRef.current = false;
    resetTranscriptBuffers();

    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) {
      setError("Voice-to-text is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = langRef.current;
    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result?.[0]?.transcript ?? "";
        if (result?.isFinal) {
          finalChunk += transcript;
        } else {
          interim += transcript;
        }
      }

      if (finalChunk) {
        finalTranscriptRef.current = `${finalTranscriptRef.current} ${finalChunk}`.replace(/\s+/g, " ").trim();
      }
      interimTranscriptRef.current = interim.replace(/\s+/g, " ").trim();

      const combined = [finalTranscriptRef.current, interimTranscriptRef.current].filter(Boolean).join(" ").trim();
      setLiveTranscript(combined);
    };

    recognition.onerror = (event) => {
      if (cancelledRef.current || event.error === "aborted") return;
      hadErrorRef.current = true;
      setError(getSpeechErrorMessage(event.error));
    };

    recognition.onend = () => {
      const wasCancelled = cancelledRef.current;
      const hadError = hadErrorRef.current;
      const finalText = [finalTranscriptRef.current, interimTranscriptRef.current]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      recognitionRef.current = null;
      releaseHardware();
      resetTranscriptBuffers();
      setStatus("idle");
      setElapsed(0);

      if (wasCancelled) return;

      if (finalText) {
        onTranscriptRef.current(finalText);
      } else if (!hadError) {
        setError("Could not hear clear speech. Please try again.");
      }
    };

    try {
      recognition.start();
      setElapsed(0);
      setStatus("recording");

      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);

      void startVisualizer();
    } catch {
      recognitionRef.current = null;
      releaseHardware();
      resetTranscriptBuffers();
      setStatus("idle");
      setError("Could not start voice recognition. Check your microphone and try again.");
    }
  }, [releaseHardware, resetTranscriptBuffers, startVisualizer]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (recognition) {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        try {
          recognition.abort();
        } catch {
          // Ignore if already stopped
        }
      }
      releaseHardware();
    };
  }, [releaseHardware]);

  return {
    status,
    elapsed,
    levels,
    liveTranscript,
    error,
    clearError: () => setError(null),
    startRecording,
    stopRecording,
    cancelTranscription,
  };
}
