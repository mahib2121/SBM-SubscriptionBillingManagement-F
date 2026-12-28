"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, Mic, Sparkles, Square, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getApiError } from "@/lib/errors";
import { cn } from "@/lib/utils";

import { ledgerlyAiApi } from "./api";
import { MessageRenderer } from "./MessageRenderer";
import type { AiHistoryItem, ChatMessage, LedgerlyAiMode } from "./types";
import { useVoiceToText } from "./useVoiceToText";

const DASHBOARD_QUICK_PROMPTS: ReadonlyArray<{ label: string; faqId?: string }> = [
  { label: "Give me a quick summary of our business" },
  { label: "Which invoices are overdue right now?" },
  { label: "amader koyta subscription past due ache?" },
  { label: "আমাদের চালু প্ল্যানগুলো কী কী?" },
];

const PUBLIC_QUICK_PROMPTS: ReadonlyArray<{ label: string; faqId?: string }> = [
  { label: "What are Ledgerly's pricing plans?", faqId: "pricing_plans" },
  { label: "How does billing and Stripe payment work?", faqId: "customer_payment" },
  { label: "Ledgerly te ki ki feature ache?", faqId: "what_is_ledgerly" },
  { label: "কাস্টমাররা কীভাবে ইনভয়েস পেমেন্ট করবে?", faqId: "customer_payment" },
];

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

interface LedgerlyAiDrawerProps {
  mode?: LedgerlyAiMode;
  triggerClassName?: string;
}

export function LedgerlyAiDrawer({ mode = "dashboard", triggerClassName }: LedgerlyAiDrawerProps = {}) {
  const isPublic = mode === "public";
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const messageIdRef = useRef(0);

  const nextMessageId = (prefix: "u" | "a") => {
    messageIdRef.current += 1;
    return `${prefix}-${messageIdRef.current}`;
  };

  const voice = useVoiceToText({
    onTranscript: (text) => {
      setInput((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    },
  });

  // Cancel active recording / transcription if drawer closes
  useEffect(() => {
    if (!isPublic && !open && voice.status !== "idle") {
      voice.cancelTranscription();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isPublic]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (overrideText?: string, faqId?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading || (!isPublic && voice.status !== "idle")) return;

    setChatError(null);
    voice.clearError();

    const userMessage: ChatMessage = {
      id: nextMessageId("u"),
      role: "user",
      content: text,
      timestamp: formatTime(),
    };

    const history: AiHistoryItem[] = messages.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMessage]);
    if (!overrideText) setInput("");
    setIsLoading(true);

    try {
      if (isPublic) {
        const res = await ledgerlyAiApi.publicChat(text, history, faqId);
        const assistantMessage: ChatMessage = {
          id: nextMessageId("a"),
          role: "assistant",
          content: res.reply,
          timestamp: formatTime(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        const res = await ledgerlyAiApi.chat(text, history);
        const assistantMessage: ChatMessage = {
          id: nextMessageId("a"),
          role: "assistant",
          content: res.reply,
          sources: res.sources,
          timestamp: formatTime(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (err) {
      if (isPublic) {
        const pubErr = err as Error & { code?: string };
        if (pubErr.code === "AI_NOT_CONFIGURED") {
          setChatError("Ledgerly AI is not configured yet. Please try one of the quick questions above.");
        } else {
          setChatError(pubErr.message || "Could not get a response right now. Please try again.");
        }
      } else {
        const apiErr = getApiError(err);
        if (apiErr.code === "AI_NOT_CONFIGURED") {
          setChatError("Ledgerly AI is not configured yet. Add GEMINI_API_KEY in the backend .env file.");
        } else {
          setChatError(apiErr.message || "Could not get a response right now. Please try again.");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = isPublic ? PUBLIC_QUICK_PROMPTS : DASHBOARD_QUICK_PROMPTS;
  const canSend = input.trim().length > 0 && !isLoading && (isPublic || voice.status === "idle");
  const displayError = (isPublic ? null : voice.error) || chatError;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "h-8 gap-1.5 rounded-full border-border bg-card px-3 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground sm:px-3.5 sm:text-sm",
            triggerClassName,
          )}
        >
          <Sparkles className="size-3.5 text-muted-foreground" aria-hidden />
          <span>Ask Ledgerly AI</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={cn(
          "gap-0 overflow-hidden bg-card/68 p-0 backdrop-blur-2xl transition-transform duration-300 ease-out data-[state=closed]:duration-200 data-[state=open]:duration-300 dark:bg-card/60",
          isMobile
            ? "inset-x-2 bottom-2 h-[88dvh] w-[calc(100%-1rem)] rounded-2xl border border-border/60 shadow-2xl"
            : "inset-y-2.5 right-2.5 h-[calc(100dvh-1.25rem)] w-[30vw] min-w-[340px] rounded-2xl border border-border/60 shadow-2xl sm:max-w-none",
        )}
      >
        {/* Header (strictly monochrome icons) */}
        <SheetHeader className="flex flex-row items-center justify-between border-b px-5 py-4 pr-12">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg border bg-muted text-foreground">
              <Sparkles className="size-3.5" aria-hidden />
            </span>
            <SheetTitle className="text-base font-semibold tracking-tight">
              Ledgerly AI
            </SheetTitle>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setChatError(null);
              }}
              aria-label="Clear conversation"
              title="Clear conversation"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          )}
          <SheetDescription className="sr-only">
            {isPublic
              ? "Public product guide answering general questions about Ledgerly."
              : "Read-only assistant that answers questions using the data your role can access."}
          </SheetDescription>
        </SheetHeader>

        {/* Messages area */}
        <div
          data-lenis-prevent
          className="flex flex-1 flex-col gap-3 overflow-y-auto p-5"
        >
          {messages.length === 0 ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm leading-relaxed text-foreground">
                {isPublic
                  ? "Ask general questions about Ledgerly plans, pricing, invoices, or Stripe payments in English, Bangla, or Banglish."
                  : "Ask about your subscriptions, invoices, customers, payments, or revenue in English, Bangla, or Banglish."}
              </p>
              <div className="flex flex-col gap-2">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt.label}
                    type="button"
                    disabled={isLoading || (!isPublic && voice.status !== "idle")}
                    onClick={() => void handleSend(prompt.label, prompt.faqId)}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                  >
                    {prompt.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) =>
              msg.role === "user" ? (
                <div
                  key={msg.id}
                  className="ml-auto max-w-[85%] rounded-2xl rounded-br-md border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground"
                >
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="mr-auto max-w-[92%] rounded-2xl rounded-bl-md border border-border bg-card px-3.5 py-2.5"
                >
                  <MessageRenderer
                    content={msg.content}
                    sources={msg.sources}
                    onNavigate={() => {
                      if (isMobile) setOpen(false);
                    }}
                  />
                  <span className="mt-1 block text-right text-[10px] text-muted-foreground">
                    {msg.timestamp}
                  </span>
                </div>
              ),
            )
          )}

          {isLoading && (
            <div className="mr-auto flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
              <span>{isPublic ? "Finding the answer..." : "Checking your records..."}</span>
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Composer bar */}
        <div className="bg-transparent p-3 sm:p-4">
          {displayError && (
            <div
              role="alert"
              className="mb-2 flex items-start justify-between gap-2 rounded-lg border border-border bg-muted/60 px-3 py-2 text-xs text-foreground"
            >
              <p>{displayError}</p>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => {
                  voice.clearError();
                  setChatError(null);
                }}
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </div>
          )}

          <div
            className={cn(
              "flex items-center gap-2 rounded-full border bg-card px-2 py-1.5 transition-colors",
              voice.status === "recording"
                ? "border-foreground/50 ring-2 ring-ring/20"
                : "border-input focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
            )}
          >
            {/* Microphone button (dashboard only; public mode is text-only) */}
            {!isPublic && (
              <button
                type="button"
                disabled={voice.status === "transcribing" || isLoading}
                onClick={
                  voice.status === "recording"
                    ? voice.stopRecording
                    : () => void voice.startRecording()
                }
                aria-label={voice.status === "recording" ? "Stop recording" : "Record voice message"}
                title={voice.status === "recording" ? "Stop recording" : "Record voice message"}
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40",
                  voice.status === "recording"
                    ? "bg-muted text-foreground hover:bg-muted/80"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {voice.status === "recording" ? (
                  <Square className="size-4 fill-current" aria-hidden />
                ) : (
                  <Mic className="size-4" aria-hidden />
                )}
              </button>
            )}

            {/* Center slot: Live transcript + visualizer while recording OR text field */}
            {!isPublic && voice.status === "recording" ? (
              <div
                className="flex h-9 min-w-0 flex-1 items-center gap-2 px-1"
                role="status"
                aria-live="polite"
                aria-label="Recording audio"
              >
                <span className="size-2 shrink-0 animate-pulse rounded-full bg-foreground" />
                {voice.liveTranscript ? (
                  <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                    {voice.liveTranscript}
                  </span>
                ) : (
                  <div className="flex h-6 min-w-0 flex-1 items-center justify-center gap-[3px]">
                    {voice.levels.map((level, index) => (
                      <span
                        key={index}
                        className="w-[3px] rounded-full bg-foreground/80 transition-[height] duration-75 ease-out"
                        style={{ height: `${Math.round(level * 24)}px` }}
                      />
                    ))}
                  </div>
                )}
                <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                  {formatDuration(voice.elapsed)}
                </span>
              </div>
            ) : !isPublic && voice.status === "transcribing" ? (
              <div className="flex h-9 min-w-0 flex-1 items-center px-1">
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground"
                >
                  <Loader2 className="size-3.5 shrink-0 animate-spin text-muted-foreground" aria-hidden />
                  <span className="truncate">Converting Speech to Text</span>
                  <button
                    type="button"
                    onClick={voice.cancelTranscription}
                    aria-label="Cancel speech to text"
                    title="Cancel"
                    className="ml-0.5 flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                </div>
              </div>
            ) : (
              <input
                ref={inputRef}
                type="text"
                value={input}
                maxLength={isPublic ? 500 : 2000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder="Ask in English, বাংলা, or Banglish..."
                aria-label="Ask Ledgerly AI"
                disabled={isLoading}
                className={cn(
                  "h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-60",
                  isPublic ? "px-2" : "px-1",
                )}
              />
            )}

            {/* Send button in default project blue (--primary) */}
            <Button
              type="button"
              size="icon"
              disabled={!canSend}
              onClick={() => void handleSend()}
              aria-label="Send message"
              className="size-9 shrink-0 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
            >
              <ArrowUp className="size-4" aria-hidden />
            </Button>
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            {isPublic
              ? "Public product guide · No account access"
              : "Read-only assistant · Access controlled by your account role"}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
