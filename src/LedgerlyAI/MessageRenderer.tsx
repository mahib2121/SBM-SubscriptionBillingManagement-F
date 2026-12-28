"use client";

import React from "react";
import Link from "next/link";

import type { AiSource } from "./types";

const EMOJI_REGEX =
  /[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;

function stripEmojis(text: string): string {
  return text.replace(EMOJI_REGEX, "").replace(/[ \t]{2,}/g, " ");
}

interface MessageRendererProps {
  content: string;
  sources?: AiSource[];
  onNavigate?: () => void;
}

/**
 * Clean monochrome renderer for Ledgerly AI replies.
 * Strips any emojis, formats bold highlights and internal Next.js links,
 * and shows a subtle Source Reference footer directly below the answer.
 */
export function MessageRenderer({ content, sources, onNavigate }: MessageRendererProps) {
  const clean = stripEmojis(content);
  const parts: React.ReactNode[] = [];
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(clean)) !== null) {
    if (match.index > lastIndex) {
      parts.push(clean.slice(lastIndex, match.index));
    }
    const label = match[1];
    const url = match[2];
    const isInternal = url.startsWith("/");

    if (isInternal) {
      parts.push(
        <Link
          key={`link-${match.index}`}
          href={url}
          onClick={onNavigate}
          className="font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-75"
        >
          {label}
        </Link>,
      );
    } else {
      parts.push(
        <a
          key={`link-${match.index}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-75"
        >
          {label}
        </a>,
      );
    }

    lastIndex = linkRegex.lastIndex;
  }

  if (lastIndex < clean.length) {
    parts.push(clean.slice(lastIndex));
  }

  return (
    <div className="space-y-2">
      <div className="space-y-1 text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
        {parts.map((part, idx) => {
          if (typeof part !== "string") return <React.Fragment key={idx}>{part}</React.Fragment>;
          const boldSegments = part.split(/(\*\*[^*]+\*\*)/g);
          return (
            <React.Fragment key={idx}>
              {boldSegments.map((seg, bIdx) => {
                if (seg.startsWith("**") && seg.endsWith("**") && seg.length >= 4) {
                  return (
                    <strong key={bIdx} className="font-semibold text-foreground">
                      {seg.slice(2, -2)}
                    </strong>
                  );
                }
                return seg;
              })}
            </React.Fragment>
          );
        })}
      </div>

      {sources && sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 border-t border-border/60 pt-1.5 text-[11px] text-muted-foreground">
          <span className="font-medium">Source:</span>
          {sources.map((src, idx) => (
            <React.Fragment key={`${src.endpoint}-${src.href}-${idx}`}>
              <Link
                href={src.href}
                onClick={onNavigate}
                title={src.label}
                className="font-mono underline decoration-border underline-offset-2 transition-colors hover:text-foreground"
              >
                {src.endpoint}
              </Link>
              {idx < sources.length - 1 && <span aria-hidden>·</span>}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
