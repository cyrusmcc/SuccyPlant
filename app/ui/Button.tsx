import type { ComponentProps } from "react";

export function Button({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`border border-ink bg-accent px-5 py-2 font-medium ${className}`}
    />
  );
}
