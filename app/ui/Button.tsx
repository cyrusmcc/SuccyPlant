import type { ComponentProps } from "react";

export function Button({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`rounded-pill border-2 border-ink bg-accent px-5 py-2 font-medium ${className}`}
    />
  );
}
