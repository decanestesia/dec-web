// src/app/auth/_components/AuthShell.tsx
//
// Wrapper visual para todas las páginas de auth.
// Card centered en background dark con logo DEC.

import type { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        background: "var(--bg-0)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
        }}
      >
        {/* Card */}
        <div
          style={{
            background: "var(--bg-1)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radio)",
            padding: "1.75rem 1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <header style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                color: "var(--text-0)",
                margin: 0,
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                style={{
                  fontSize: "0.97rem",
                  color: "var(--text-2)",
                  lineHeight: 1.55,
                  margin: 0,
                }}
              >
                {subtitle}
              </p>
            )}
          </header>

          {children}
        </div>

        {footer && (
          <div
                        style={{
              textAlign: "center",
              fontSize: "0.95rem",
              color: "var(--text-2)",
              lineHeight: 1.6,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
