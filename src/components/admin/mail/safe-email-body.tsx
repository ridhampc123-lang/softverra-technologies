"use client";

import React, { useMemo } from "react";
import DOMPurify from "dompurify";

interface SafeEmailBodyProps {
  html?: string;
  text?: string;
  className?: string;
}

export function SafeEmailBody({ html, text, className = "" }: SafeEmailBodyProps) {
  const sanitizedHtml = useMemo(() => {
    if (!html) return "";
    if (typeof window === "undefined") return "";
    return DOMPurify.sanitize(html, {
      FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "input"],
      FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "onfocus"],
      ADD_ATTR: ["target", "rel"],
    });
  }, [html]);

  if (sanitizedHtml) {
    return (
      <div
        className={`prose prose-sm prose-slate max-w-none break-words text-slate-800 [&_a]:text-blue-600 [&_a]:underline [&_img]:max-w-full [&_img]:h-auto [&_table]:w-full [&_table]:border-collapse ${className}`}
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />
    );
  }

  return (
    <pre className={`whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 ${className}`}>
      {text || "(No content)"}
    </pre>
  );
}
