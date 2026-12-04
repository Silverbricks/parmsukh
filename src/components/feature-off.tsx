import Link from "next/link";

/** Shown when a country switch turns a public module off (SRS v1.3 §12). */
export function FeatureOff({ title, what }: { title: string; what: string }) {
  return (
    <div className="container-p max-w-2xl py-16 text-center" data-testid="feature-off">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3 text-charcoal-600">{what} is not available in your country at the moment.</p>
      <Link href="/" className="btn-outline mt-6 inline-block">Back to home</Link>
    </div>
  );
}
