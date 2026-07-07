"use client";

import type { PrecedenceIssue } from "@/lib/compiler/precedence";
import type { BracketReport } from "@/lib/compiler/brackets";

export interface OutputPanelProps {
  rawText: string;
  linkedin: string;
  xrayUrl: string;
  precedenceIssues: PrecedenceIssue[];
  overLinkedInLimit: boolean;
  bracketReport: BracketReport;
  onFixBrackets: () => void;
}

export function OutputPanel({
  rawText,
  linkedin,
  xrayUrl,
  precedenceIssues,
  overLinkedInLimit,
  bracketReport,
  onFixBrackets,
}: OutputPanelProps) {
  if (!rawText.trim()) {
    return (
      <p className="w-full max-w-2xl text-sm text-zinc-500">
        Type a query above to see the LinkedIn Boolean string and Google
        X-ray URL here.
      </p>
    );
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      {!bracketReport.balanced && (
        <div className="flex items-center justify-between gap-2 rounded border border-red-400 bg-red-50 p-2 text-xs text-red-900 dark:bg-red-950 dark:text-red-200">
          <span>
            This query has an unclosed bracket or quote, so it may not mean
            what you expect.
          </span>
          <button
            type="button"
            onClick={onFixBrackets}
            className="shrink-0 rounded border border-red-400 px-2 py-1 dark:border-red-700"
          >
            Fix
          </button>
        </div>
      )}

      {precedenceIssues.map((issue, i) => (
        <div
          key={i}
          className="rounded border border-amber-400 bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-200"
        >
          <strong>{issue.original}</strong> will be read as{" "}
          <strong>{issue.interpreted}</strong>. Add brackets if that&apos;s not
          what you meant.
        </div>
      ))}

      {overLinkedInLimit && (
        <div className="rounded border border-red-400 bg-red-50 p-2 text-xs text-red-900 dark:bg-red-950 dark:text-red-200">
          This query is over LinkedIn&apos;s ~500-character free search limit.
          Turn off synonym expansion, or use the Google X-ray search below
          instead — it has no limit.
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-500">
          LinkedIn Boolean string
        </label>
        <div className="flex gap-2">
          <textarea
            readOnly
            value={linkedin}
            rows={3}
            className="w-full rounded border border-zinc-300 p-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(linkedin)}
            className="h-fit shrink-0 rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          >
            Copy
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-500">
          Google X-ray search
        </label>
        <div className="flex gap-2">
          <a
            href={xrayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 truncate rounded border border-zinc-300 p-2 text-sm text-blue-600 underline dark:border-zinc-700"
          >
            {xrayUrl}
          </a>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(xrayUrl)}
            className="shrink-0 rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
