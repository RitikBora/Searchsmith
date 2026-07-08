"use client";

import { useId, useState } from "react";
import type { CSSProperties, ReactNode, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

interface SharedProps {
  label?: ReactNode;
  /** Error message; also switches border/ring to danger. */
  error?: ReactNode;
  /** Use the mono font — for Boolean query strings. @default false */
  mono?: boolean;
  style?: CSSProperties;
  id?: string;
}

export type InputProps = SharedProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "id"> & {
    multiline?: false;
  };

export type TextareaProps = SharedProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "style" | "id"> & {
    multiline: true;
    rows?: number;
  };

/**
 * Text field with label + error slot. Set `mono` for Boolean query strings and
 * `multiline` for the query editor. Periwinkle focus ring.
 */
export function Input(props: InputProps | TextareaProps) {
  const { label = null, error = null, mono = false, style = {}, id, ...rest } = props;
  const [focused, setFocused] = useState(false);
  const generatedId = useId();
  const inputId = id || generatedId;

  const fieldStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    fontSize: "var(--text-base)",
    fontFamily: mono ? "var(--font-mono)" : "var(--font-body)",
    color: "var(--text-body)",
    background: "var(--surface-card)",
    border: `1px solid ${error ? "var(--danger)" : focused ? "var(--color-accent)" : "var(--border-default)"}`,
    borderRadius: "var(--radius-md)",
    outline: "none",
    boxShadow: focused ? `0 0 0 3px ${error ? "rgba(199,68,59,0.15)" : "rgba(127,119,221,0.22)"}` : "none",
    transition: "border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)",
    resize: props.multiline ? "vertical" : "none",
    ...style,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: "var(--text-sm)",
            fontWeight: "var(--weight-medium)",
            fontFamily: "var(--font-body)",
            color: "var(--text-body)",
          }}
        >
          {label}
        </label>
      )}
      {props.multiline ? (
        <textarea
          id={inputId}
          rows={props.rows ?? 3}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={fieldStyle}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={inputId}
          type="text"
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={fieldStyle}
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
      {error && (
        <span style={{ fontSize: "var(--text-xs)", color: "var(--danger)", fontFamily: "var(--font-body)" }}>
          {error}
        </span>
      )}
    </div>
  );
}
