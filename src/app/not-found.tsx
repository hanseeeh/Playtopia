import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="grid min-h-[min(60vh,520px)] place-items-center rounded-2xl border border-line bg-surface p-6 text-center">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Halaman tidak ditemukan</h2>
        <p className="mt-3 text-dim">Tautannya mungkin salah atau sudah berubah.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-text transition hover:opacity-90"
        >
          Kembali ke menu
        </Link>
      </div>
    </div>
  );
}
