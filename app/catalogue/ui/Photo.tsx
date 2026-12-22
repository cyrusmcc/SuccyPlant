// DESIGN.md §13: a first photo from Commons, always with its credit; STYLE.md §4 keeps the empty frame otherwise.
import type { Photo as PhotoData } from "../schema";
import { PhotoSlot } from "~/ui/PhotoSlot";

export function Photo({ photo, alt }: { photo: PhotoData | null; alt: string }) {
  if (!photo) return <PhotoSlot label="no photos yet" />;
  return (
    <figure>
      <img src={photo.url} alt={alt} loading="lazy" className="aspect-[4/3] w-full rounded-card border-2 border-ink object-cover" />
      <figcaption className="mt-1 text-xs text-muted">
        photo: {photo.credit}, {photo.licence},{" "}
        <a href={photo.page} className="underline decoration-hairline underline-offset-4">
          via wikimedia commons
        </a>
      </figcaption>
    </figure>
  );
}
