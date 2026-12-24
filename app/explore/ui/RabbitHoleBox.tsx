// DESIGN.md §2.5: today's rabbit hole, with the page's own photo when it has one and a drawing when it doesn't.
import { Photo } from "~/catalogue/ui/Photo";
import type { Photo as PhotoData } from "~/catalogue/schema";
import { Box } from "~/ui/Box";
import { TextLink } from "~/ui/TextLink";
import type { RabbitHole } from "../rabbit-holes";

export function RabbitHoleBox({ hole, photo }: { hole: RabbitHole; photo: PhotoData | undefined }) {
  return (
    <Box title={<>today&rsquo;s rabbit hole</>}>
      <div data-realm={hole.realm} className="grid gap-6 sm:grid-cols-[2fr_3fr]">
        {photo ? (
          <Photo photo={photo} alt={hole.start.name} />
        ) : (
          <div className="border border-ink bg-paper p-6">
            <img src={`/doodles/${hole.doodle}.svg`} alt="" className="mx-auto w-full max-w-56" />
          </div>
        )}
        <div>
          <h3 className="font-display text-3xl leading-tight font-bold text-balance">{hole.title}</h3>
          <p className="mt-3">{hole.text}</p>
          <dl className="mt-4 text-sm [&>div]:grid [&>div]:grid-cols-[6rem_1fr] [&>div]:border-t [&>div]:border-rule [&>div]:py-2">
            <div>
              <dt className="text-muted">start with</dt>
              <dd>
                <TextLink to={hole.start.to}>{hole.start.name}</TextLink>
              </dd>
            </div>
            <div>
              <dt className="text-muted">go deeper</dt>
              <dd>
                {hole.next.map((n, i) => (
                  <span key={n.to}>
                    {i > 0 ? ", " : null}
                    <TextLink to={n.to}>{n.name}</TextLink>
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </Box>
  );
}
