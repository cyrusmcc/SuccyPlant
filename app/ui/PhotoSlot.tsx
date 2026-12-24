// STYLE.md §4: an empty slot is a plain frame, never stock imagery.
export function PhotoSlot({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      className={`flex aspect-[4/3] items-center justify-center rounded-card border-2 border-dashed border-hairline bg-card p-3 text-center text-sm text-muted ${className}`}
    >
      {label}
    </div>
  );
}
