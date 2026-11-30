// Simple SVG club crest (shield + hawk-ish chevron). Replace with the real badge in /public.
export default function Crest({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" role="img" aria-label="Redmoor United crest">
      <defs>
        <linearGradient id="crestg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4655" />
          <stop offset="1" stopColor="#8e0f1b" />
        </linearGradient>
      </defs>
      <path d="M50 3 L95 18 V58 C95 85 72 104 50 112 C28 104 5 85 5 58 V18 Z" fill="url(#crestg)" stroke="#fff" strokeWidth="4" />
      <path d="M22 40 L50 28 L78 40 L50 82 Z" fill="#fff" opacity=".95" />
      <path d="M36 42 L50 36 L64 42 L50 66 Z" fill="#d4202f" />
      <circle cx="50" cy="20" r="4" fill="#f5c451" />
    </svg>
  );
}
