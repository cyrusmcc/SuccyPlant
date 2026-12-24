// DESIGN.md §14: what is kept about a reader and a keeper, in plain words. Keep it true to the code.
import { ISSUES } from "~/site/links";
import { Box } from "~/ui/Box";
import { TextLink } from "~/ui/TextLink";
import { described } from "~/ui/titled";
import type { Route } from "./+types/privacy";

export const meta: Route.MetaFunction = () =>
  described({ title: ["privacy"], description: "What nichepedia keeps about you, what it doesn't, and how to take it with you or delete it." });

export default function Privacy() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1>privacy</h1>
      <Box title="if you only read" className="mt-8">
        <p>
          there are no ads, no analytics and no tracking cookies. your trail of pages stays in your browser and goes when you close the tab.
        </p>
        <p className="mt-3">
          photos load straight from the places that host them, such as Wikimedia and iNaturalist, so those sites see your browser&apos;s
          address the way any site does.
        </p>
      </Box>
      <Box title="if you make an account" className="mt-5">
        <p>
          we keep your keeper name, your email, a scrambled copy of your password that can&apos;t be read back, and your favourites, notes and
          lists. each time you sign in we also keep your browser&apos;s address and name with that sign-in. one cookie keeps you signed in.
        </p>
        <p className="mt-3">
          your email is only used to sign you in and, if you ask, to send a link for a new password. that link goes out through Resend, a mail service, which
          sees the address it is sent to. nothing is sold. notes are only
          ever yours. a list is private until you share it, and then it shows your keeper name.
        </p>
      </Box>
      <Box title="taking it with you, or deleting it" className="mt-5">
        <p>
          <TextLink to="/account">your account page</TextLink> has a download of your name, email, favourites, notes and lists, and a button that deletes the
          account and all of it right away. backups of the database hold a copy for up to two weeks after that.
        </p>
        <p className="mt-3">
          for anything else,{" "}
          <a href={ISSUES} className="text-link underline underline-offset-2 hover:text-link-hover">
            open an issue
          </a>
          . issues are public, so leave personal details out.
        </p>
      </Box>
    </main>
  );
}
