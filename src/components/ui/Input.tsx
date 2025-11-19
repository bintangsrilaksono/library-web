// src/components/ui/Input.tsx
import React, { useId } from "react";

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helper?: string;
  error?: string | null;
}

export default function Input({ label, helper, error, id, ...rest }: Props) {
  const generatedId = useId?.();
  const inputId =
    id ?? generatedId ?? `input-${Math.random().toString(36).slice(2, 9)}`;

  return (
    <div>
      {label && (
        <label
          htmlFor={inputId}
          style={{ display: "block", marginBottom: 8, fontWeight: 600 }}
        >
          {label}
        </label>
      )}

      <input id={inputId} {...rest} className="login-input" />

      {error && <div style={{ color: "red", marginTop: 6 }}>{error}</div>}

      {!error && helper && (
        <div style={{ color: "#6b7280", fontSize: 12, marginTop: 6 }}>
          {helper}
        </div>
      )}
    </div>
  );
}
