"use client";

import { useState } from "react";
import type { PrecedenceIssue } from "@/lib/compiler/precedence";
import type { BracketReport } from "@/lib/compiler/brackets";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export interface OutputPanelProps {
  rawText: string;
  linkedin: string;
  xrayUrl: string;
  precedenceIssues: PrecedenceIssue[];
  overLinkedInLimit: boolean;
  bracketReport: BracketReport;
  onFixBrackets: () => void;
}

const toneStyles = {
  danger: { bg: "#FBE9E7", border: "var(--danger)", fg: "var(--danger)" },
  warning: { bg: "#FaF1DE", border: "var(--warning)", fg: "var(--warning)" },
} as const;

function Banner({
  tone,
  icon,
  children,
  action,
}: {
  tone: keyof typeof toneStyles;
  icon: "x" | "alert";
  children: React.ReactNode;
  action?: { label: string; onClick: () => void };
}) {
  const t = toneStyles[tone];
  return (
    <div
      className="flex items-start justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] p-[var(--space-3)] text-[13.5px] leading-[1.45]"
      style={{ background: t.bg, border: `1px solid ${t.border}`, color: "var(--text-body)" }}
    >
      <div className="flex items-start gap-[9px]">
        <span style={{ color: t.fg, marginTop: 1 }}>
          <Icon name={icon} size={16} />
        </span>
        <span>{children}</span>
      </div>
      {action && (
        <Button variant="outline" size="sm" onClick={action.onClick} style={{ flexShrink: 0 }}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

function CopyField({
  label,
  value,
  mono = true,
  href,
}: {
  label: string;
  value: string;
  mono?: boolean;
  href?: string;
}) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      <span
        className="text-[var(--text-xs)] font-[var(--weight-semibold)] uppercase tracking-[var(--tracking-wide)] text-[var(--text-muted)]"
      >
        {label}
      </span>
      <div className="flex gap-[var(--space-2)]">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 truncate rounded-[var(--radius-md)] p-[10px_12px] text-[13.5px]"
            style={{
              fontFamily: mono ? "var(--font-mono)" : "var(--font-body)",
              color: "var(--indigo-700)",
              background: "var(--paper-50)",
              border: "1px solid var(--border-default)",
            }}
          >
            {value}
          </a>
        ) : (
          <textarea
            readOnly
            value={value}
            rows={3}
            className="w-full box-border rounded-[var(--radius-md)] p-[10px_12px] text-[13.5px] leading-[1.6] outline-none resize-none"
            style={{
              fontFamily: mono ? "var(--font-mono)" : "var(--font-body)",
              color: "var(--ink-900)",
              background: "var(--paper-50)",
              border: "1px solid var(--border-default)",
            }}
          />
        )}
        <Button
          variant={copied ? "secondary" : "outline"}
          size="sm"
          onClick={copy}
          iconLeft={<Icon name={copied ? "check" : "copy"} size={15} />}
          style={{ flexShrink: 0, alignSelf: "flex-start" }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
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
      <Card padding="var(--space-5)" style={{ minHeight: 220 }}>
        <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-[var(--space-2)] text-center text-[var(--text-muted)]">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)]"
            style={{ background: "var(--tint-100)", color: "var(--indigo-700)" }}
          >
            <Icon name="search-check" size={22} />
          </span>
          <span className="max-w-[240px] text-[14px]">
            Type a query above to see the LinkedIn Boolean string and Google X-ray URL here.
          </span>
        </div>
      </Card>
    );
  }

  return (
    <Card padding="var(--space-5)">
      <div className="flex flex-col gap-[var(--space-4)]">
        {!bracketReport.balanced && (
          <Banner tone="danger" icon="x" action={{ label: "Fix", onClick: onFixBrackets }}>
            This query has an unclosed bracket or quote, so it may not mean what you expect.
          </Banner>
        )}

        {precedenceIssues.map((issue, i) => (
          <Banner key={i} tone="warning" icon="alert">
            <strong>{issue.original}</strong> will be read as <strong>{issue.interpreted}</strong>. Add
            brackets if that&apos;s not what you meant.
          </Banner>
        ))}

        {overLinkedInLimit && (
          <Banner tone="danger" icon="alert">
            This query is over LinkedIn&apos;s ~500-character free search limit. Turn off synonym
            expansion, or use the Google X-ray search below instead — it has no limit.
          </Banner>
        )}

        <CopyField label="LinkedIn Boolean string" value={linkedin} />
        <CopyField label="Google X-ray search" value={xrayUrl} href={xrayUrl} />
      </div>
    </Card>
  );
}
