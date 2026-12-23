// DESIGN.md §13: photos from open sources, always with their credit; STYLE.md §4 keeps the empty frame otherwise.
import { PhotoSlot } from "~/ui/PhotoSlot";
import type { Photo as PhotoData } from "../schema";

const frame = "aspect-[4/3] w-full rounded-card border-2 border-ink object-cover";

export function Photo({ photo, alt }: { photo: PhotoData | undefined; alt: string }) {
  if (!photo) return <PhotoSlot label="no photos yet" />;
  return (
    <figure>
      <img src={photo.url} alt={alt} loading="lazy" className={frame} />
      <figcaption className="mt-1 text-xs text-muted">
        photo: {photo.credit}, {photo.licence},{" "}
        <a href={photo.page} className="underline decoration-hairline underline-offset-4">
          via {photo.source}
        </a>
      </figcaption>
    </figure>
  );
}

/** A card's picture. The name beside it says what it is, and hovering gives the credit the page itself prints. */
export function Cover({ photo }: { photo: PhotoData | undefined }) {
  if (!photo) return <PhotoSlot label="no photo yet" />;
  return <img src={photo.url} alt="" title={`photo: ${photo.credit}, ${photo.licence}`} loading="lazy" className={frame} />;
}

/** Every photo after the one at the top of the page. */
export function MorePhotos({ photos, alt }: { photos: readonly PhotoData[]; alt: string }) {
  if (photos.length === 0) return null;
  return (
    <section aria-labelledby="more-photos" className="mt-10">
      <h2 id="more-photos" className="font-hand text-4xl">
        more photos
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p) => (
          <li key={p.page}>
            <Photo photo={p} alt={alt} />
          </li>
        ))}
      </ul>
    </section>
  );
}
