// src/components/ui/Button.tsx
import React from "react";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  loading?: boolean;
  loadingText?: string;
  children?: React.ReactNode;
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export default function Button(props: ButtonProps): React.ReactElement {
  const {
    variant = "primary",
    size = "md",
    children,
    className = "",
    loading = false,
    loadingText,
    disabled,
    ...rest
  } = props;

  const base =
    "inline-flex items-center justify-center font-medium select-none";
  const variantClass = variant === "primary" ? "btn-primary" : "btn-outline";
  const sizeClass = sizes[size];

  const isDisabled = Boolean(disabled) || loading;

  const spinner = React.createElement(
    "span",
    {
      className: "inline-block animate-spin mr-2",
      style: {
        width: 14,
        height: 14,
        border: "2px solid rgba(255,255,255,0.6)",
        borderTopColor: "transparent",
        borderRadius: 999,
      },
      "aria-hidden": true,
    },
    null
  );

  const content = loading
    ? loadingText
      ? [spinner, loadingText]
      : [spinner, children]
    : children;

  return React.createElement(
    "button",
    {
      ...rest,
      disabled: isDisabled,
      className: `${base} ${sizeClass} ${variantClass} ${className}`.trim(),
      type:
        (rest &&
          (rest as React.ButtonHTMLAttributes<HTMLButtonElement>).type) ||
        "button",
    },
    content as React.ReactNode
  );
}
