import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] grid place-items-center text-center px-4 pt-14">
      <div>
        <p className="font-display text-[10rem] leading-none text-club-light">404</p>
        <h1 className="font-display text-4xl">Offside! That page doesn&apos;t exist.</h1>
        <Link href="/" className="inline-block mt-6 px-6 py-3 rounded-full bg-club text-white font-semibold hover:bg-club-light transition">
          Back to kick-off
        </Link>
      </div>
    </div>
  );
}
