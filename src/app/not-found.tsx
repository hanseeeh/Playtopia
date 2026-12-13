import { Notice } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="page">
      <div className="grid min-h-[min(60vh,520px)] place-items-center rounded-2xl border border-line bg-surface p-6">
        <Notice title="Halaman tidak ditemukan" message="Tautannya mungkin salah atau sudah berubah." link="Kembali ke menu" />
      </div>
    </div>
  );
}
