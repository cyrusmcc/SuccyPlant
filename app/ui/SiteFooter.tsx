// DESIGN.md §14: the foot of every page.
import { ISSUES } from "~/site/links";
import { TextLink } from "./TextLink";

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-hairline bg-card">
      <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-6 py-5 text-sm">
        <li>
          <TextLink to="/about">about and credits</TextLink>
        </li>
        <li>
          <TextLink to="/privacy">privacy</TextLink>
        </li>
        <li>
          <a href={ISSUES} className="text-link underline underline-offset-2 hover:text-link-hover">
            something wrong on a page?
          </a>
        </li>
      </ul>
    </footer>
  );
}
