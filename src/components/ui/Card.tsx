"use client";

import { useState } from "react";
import type { CSSProperties, ReactNode, HTMLAttributes } from "react";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "style"> {
  /** Enables hover-lift + shadow. Use for clickable cards. @default false */
  interactive?: boolean;
  /** CSS padding shorthand. @default "var(--space-5)" */
  padding?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/**
 * The core surface primitive for SearchSmith. Soft cool-tinted shadow, hairline
 * border, 14px radius. Set `interactive` for a hover-lift on clickable cards.
 */
export function Card({
  interactive = false,
  padding = "var(--space-5)",
  style = {},
  children,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: CardProps) {
  const [hover, setHover] = useState(false);

  return (
    <div
      onMouseEnter={
        interactive
          ? (e) => {
              setHover(true);
              onMouseEnter?.(e);
            }
          : onMouseEnter
      }
      onMouseLeave={
        interactive
          ? (e) => {
              setHover(false);
              onMouseLeave?.(e);
            }
          : onMouseLeave
      }
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        boxShadow: hover ? "var(--shadow-lg)" : "var(--shadow-sm)",
        padding,
        transform: hover ? "translateY(-2px)" : "translateY(0)",
        transition: "transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out)",
        cursor: interactive ? "pointer" : "default",
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
