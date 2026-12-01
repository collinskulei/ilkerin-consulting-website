import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mx-auto mb-8 block w-fit">
          <Image src="/brand/logo-color.png" alt="Ilkerin Consulting" width={200} height={60} loading="eager" className="h-12 w-auto" />
        </Link>
        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm sm:p-8">{children}</div>
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/" className="hover:text-brand-dark">
            ← Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
