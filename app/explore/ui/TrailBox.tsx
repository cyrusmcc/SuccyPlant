// DESIGN.md §2.5: the home page's own view of the trail, as a path of links.
import { Box } from "~/ui/Box";
import { TextLink } from "~/ui/TextLink";
import { useTrail } from "../trail-store";

export function TrailBox({ className }: { className: string }) {
  const trail = useTrail();
  return (
    <Box title="how deep are you?" className={className}>
      {trail.length === 0 ? (
        <p>You just got here. Pages you open will show up in this box until you close the tab.</p>
      ) : (
        <>
          <p>Your trail this visit:</p>
          <ol className="mt-2 flex flex-wrap gap-x-2">
            {trail.map((e, i) => (
              <li key={e.path}>
                {i > 0 ? <span aria-hidden>&rarr; </span> : null}
                <TextLink to={e.path}>{e.title}</TextLink>
              </li>
            ))}
          </ol>
        </>
      )}
    </Box>
  );
}
