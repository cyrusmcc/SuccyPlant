// A summary quoted from elsewhere shows where it came from; CC BY-SA text requires it.
export function Summary({ text, source }: { text: string; source: string | null }) {
  if (!text) return null;
  return (
    <div className="mt-4 max-w-2xl">
      <p>{text}</p>
      {source ? <p className="mt-1 text-xs text-muted">text from {source}</p> : null}
    </div>
  );
}
