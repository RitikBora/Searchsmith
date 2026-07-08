import type { CSSProperties, ReactNode, HTMLAttributes } from "react";

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "style"> {
  /** Semantic tone. @default "neutral" */
  tone?: "neutral" | "accent" | "success" | "danger" | "warning" | "mono";
  /** @default "md" */
  size?: "sm" | "md";
  style?: CSSProperties;
  children?: ReactNode;
}

/**
 * Compact uppercase pill for status, labels, and Boolean operator chips
 * (AND / OR / NOT). Tones map to the semantic palette.
 */
export function Badge({ tone = "neutral", size = "md", style = {}, children, ...rest }: BadgeProps) {
  const tones: Record<string, { bg: string; fg: string }> = {
    neutral: { bg: "var(--surface-tint)", fg: "var(--color-primary)" },
    accent: { bg: "#EBE9FC", fg: "var(--indigo-700)" },
    success: { bg: "#E4F3EC", fg: "var(--success)" },
    danger: { bg: "#FBE9E7", fg: "var(--danger)" },
    warning: { bg: "#FaF1DE", fg: "var(--warning)" },
    mono: { bg: "var(--ink-900)", fg: "var(--white)" },
  };
  const t = tones[tone] || tones.neutral;
  const sizes = {
    sm: { padding: "2px 8px", fontSize: "11px" },
    md: { padding: "3px 10px", fontSize: "var(--text-xs)" },
  };
  const s = sizes[size] || sizes.md;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: s.padding,
        fontSize: s.fontSize,
        fontFamily: "var(--font-body)",
        fontWeight: "var(--weight-semibold)",
        letterSpacing: "var(--tracking-wide)",
        textTransform: "uppercase",
        borderRadius: "var(--radius-pill)",
        background: t.bg,
        color: t.fg,
        lineHeight: 1.4,
        whiteSpace: "nowrap",
        ...style,
      }}
      {...rest}
    >
      {children}
    </span>
  );
}
