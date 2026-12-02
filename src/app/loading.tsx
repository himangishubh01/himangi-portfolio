/** Shown while the page is being generated on demand (e.g. right after a GitHub webhook refresh). */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="fixed inset-0 flex items-center justify-center bg-bg">
      <div className="flex items-center gap-3 font-display text-2xl font-semibold text-fg">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
        Himangi
      </div>
    </div>
  );
}
