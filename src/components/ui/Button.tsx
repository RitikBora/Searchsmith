"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { CSSProperties, ReactNode, ButtonHTMLAttributes } from "react";
import type { HTMLMotionProps } from "motion/react";

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style"> {
  /** Visual style. @default "primary" */
  variant?: "primary" | "secondary" | "outline" | "ghost";
  /** Size. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Element rendered before the label. */
  iconLeft?: ReactNode;
  /** Element rendered after the label. */
  iconRight?: ReactNode;
  style?: CSSProperties;
  children?: ReactNode;
}

// Critically damped (damping = 2*sqrt(stiffness)) — the DS's motion guideline
// calls for "no bounces", so this snaps back with no overshoot.
const PRESS_SPRING = { type: "spring", stiffness: 400, damping: 40 } as const;

/**
 * Primary action button for SearchSmith. Indigo fill for the main action,
 * tinted/outline/ghost for secondary actions. Subtle press-scale animation.
 */
export function Button({
  variant = "primary",
  size = "md",
  disabled = false,
  type = "button",
  iconLeft = null,
  iconRight = null,
  style = {},
  children,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: ButtonProps) {
  const [hover, setHover] = useState(false);

  const sizes = {
    sm: { padding: "6px 12px", fontSize: "var(--text-sm)", radius: "var(--radius-sm)", gap: "6px" },
    md: { padding: "9px 16px", fontSize: "var(--text-base)", radius: "var(--radius-md)", gap: "8px" },
    lg: { padding: "12px 22px", fontSize: "var(--text-md)", radius: "var(--radius-md)", gap: "10px" },
  };
  const s = sizes[size] || sizes.md;

  const variants: Record<string, CSSProperties> = {
    primary: {
      background: hover ? "var(--color-primary-hover)" : "var(--color-primary)",
      color: "var(--text-on-primary)",
      border: "1px solid transparent",
      boxShadow: hover ? "var(--shadow-md)" : "var(--shadow-sm)",
    },
    secondary: {
      background: hover ? "#E2E0FB" : "var(--surface-tint)",
      color: "var(--color-primary)",
      border: "1px solid transparent",
      boxShadow: "none",
    },
    outline: {
      background: hover ? "var(--surface-tint)" : "var(--surface-card)",
      color: "var(--color-primary)",
      border: "1px solid var(--border-default)",
      boxShadow: "none",
    },
    ghost: {
      background: hover ? "var(--surface-tint)" : "transparent",
      color: "var(--text-body)",
      border: "1px solid transparent",
      boxShadow: "none",
    },
  };
  const v = variants[variant] || variants.primary;

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onMouseEnter={(e) => {
        setHover(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHover(false);
        onMouseLeave?.(e);
      }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={PRESS_SPRING}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: s.gap,
        padding: s.padding,
        fontSize: s.fontSize,
        fontFamily: "var(--font-body)",
        fontWeight: "var(--weight-semibold)",
        lineHeight: 1,
        borderRadius: s.radius,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "background var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)",
        outline: "none",
        whiteSpace: "nowrap",
        ...v,
        ...style,
      }}
      {...(rest as HTMLMotionProps<"button">)}
    >
      {iconLeft}
      {children}
      {iconRight}
    </motion.button>
  );
}
