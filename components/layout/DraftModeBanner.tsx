export function DraftModeBanner() {
  return (
    <div className="sticky top-0 z-[60] bg-warning text-bg">
      <div className="container-site flex items-center justify-between gap-4 py-2 text-sm font-semibold">
        <span>Προεπισκόπηση: βλέπετε μη δημοσιευμένο περιεχόμενο (drafts).</span>
        {/* Route handler, not a page: a plain anchor is required. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/api/draft-mode/disable" className="underline underline-offset-4">
          Έξοδος από την προεπισκόπηση
        </a>
      </div>
    </div>
  );
}
