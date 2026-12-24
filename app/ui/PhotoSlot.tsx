// STYLE.md §4: an empty slot is a plain frame, never stock imagery.
export function PhotoSlot({ label }: { label: string }) {
  return (
    <div className="flex aspect-[4/3] items-center justify-center border border-dashed border-ink bg-accent-soft p-3 text-center text-sm text-muted">
      {label}
    </div>
  );
}
