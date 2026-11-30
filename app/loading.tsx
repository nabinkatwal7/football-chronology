// Route-level loading skeleton (shimmering placeholder cards).
export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-28 space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-16 w-2/3 mx-auto rounded-xl bg-white/5" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="relative overflow-hidden h-40 rounded-2xl bg-white/5">
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      ))}
    </div>
  );
}
