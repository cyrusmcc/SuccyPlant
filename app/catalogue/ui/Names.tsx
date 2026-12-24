// DESIGN.md §5.3: keepers' names lead; the scientific name follows.
export function Names({ names, scientificName }: { names: readonly string[]; scientificName: string }) {
  const [lead, ...rest] = names;
  return (
    <>
      <h1 className="font-hand text-7xl leading-none">{lead ?? scientificName}</h1>
      {lead === undefined ? null : (
        <p className="mt-2 text-muted">
          <span className="italic">{scientificName}</span>
          {rest.length > 0 ? <span>, also called {rest.join(", ")}</span> : null}
        </p>
      )}
    </>
  );
}
