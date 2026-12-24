import { Link, type LinkProps } from "react-router";

export function TextLink({ className = "", ...props }: LinkProps) {
  return <Link {...props} className={`text-link underline underline-offset-2 hover:text-link-hover ${className}`} />;
}
