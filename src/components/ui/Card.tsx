"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { CSSProperties, ReactNode, HTMLAttributes } from "react";
import type { HTMLMotionProps } from "motion/react";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "style"> {
  /** Enables hover-lift + shadow. Use for clickable cards. @default false */
  interactive?: boolean;
  /** CSS padding shorthand. @default "var(--space-5)" */
  padding?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

// Critically damped (damping = 2*sqrt(stiffness)) — the DS's motion guideline
// calls for "no bounces", so this settles with no overshoot.
const LIFT_SPRING = { type: "spring", stiffness: 400, damping: 40 } as const;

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
    <motion.div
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
      animate={interactive ? { y: hover ? -2 : 0 } : undefined}
      transition={LIFT_SPRING}
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        boxShadow: hover ? "var(--shadow-lg)" : "var(--shadow-sm)",
        padding,
        transition: "box-shadow var(--dur-base) var(--ease-out)",
        cursor: interactive ? "pointer" : "default",
        ...style,
      }}
      {...(rest as HTMLMotionProps<"div">)}
    >
      {children}
    </motion.div>
  );
}
