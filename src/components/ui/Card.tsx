// src/components/ui/Card.tsx
import React from "react";

type CardOwnProps = {
  children?: React.ReactNode;
  className?: string;
};

type CardProps<E extends React.ElementType> = CardOwnProps & {
  as?: E;
} & Omit<React.ComponentPropsWithoutRef<E>, keyof CardOwnProps | "as">;

export default function Card<E extends React.ElementType = "div">({
  as,
  children,
  className = "",
  ...rest
}: CardProps<E>) {
  const Tag = (as || "div") as React.ElementType;

  // createElement with properly typed props
  return React.createElement(
    Tag,
    {
      className: `card rounded-md-custom ${className}`.trim(),
      ...(rest as Record<string, unknown>),
    },
    children
  );
}
