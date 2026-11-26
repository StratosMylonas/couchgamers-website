export function SampleNotice({ kind = "άρθρο" }: { kind?: string }) {
  return (
    <aside role="note" className="rounded-md border border-warning/40 bg-warning/10 px-5 py-4 text-sm leading-relaxed text-fg-muted">
      <p className="font-bold text-warning">Περιεχόμενο δείγματος</p>
      <p className="mt-1">
        Αυτό το {kind} είναι δείγμα που δημιουργήθηκε για την παρουσίαση του site και μπορεί να αντικατασταθεί ή να διαγραφεί
        από το Sanity Studio.
      </p>
    </aside>
  );
}
