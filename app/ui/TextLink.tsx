import { Link, type LinkProps } from "react-router";

export function TextLink({ className = "", ...props }: LinkProps) {
  return <Link {...props} className={`underline decoration-accent decoration-2 underline-offset-4 ${className}`} />;
}
