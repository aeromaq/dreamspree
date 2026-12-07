/** Placeholder cards shown while a client-only list (the Travel Cart) hydrates. */
export function Skeletons({ n }: { n: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div className="skeleton-card" aria-hidden="true" key={i}>
          <div className="sk-media shimmer" />
          <div className="sk-body">
            <div className="sk-line sk-line--w40 shimmer" />
            <div className="sk-line sk-line--w80 shimmer" />
            <div className="sk-line sk-line--w60 shimmer" />
          </div>
        </div>
      ))}
    </>
  );
}
