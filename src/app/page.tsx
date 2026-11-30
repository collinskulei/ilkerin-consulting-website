import Image from "next/image";
import { getSiteSettings, telHref } from "@/lib/site-settings";

// M1 "Hello Ilkerin" page: proves the build, brand tokens and Supabase read work.
// Replaced by the real homepage in M3.
export default async function Home() {
  const { settings, source } = await getSiteSettings();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16 text-center">
      <Image
        src="/brand/logo-color.png"
        alt="Ilkerin Consulting"
        width={240}
        height={72}
        priority
      />
      <h1 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
        {settings.heroTitle}
      </h1>
      <p className="max-w-xl text-lg text-muted">{settings.heroSubtitle}</p>
      <p className="text-sm text-muted">
        New website coming soon. Call{" "}
        <a className="font-semibold text-brand-dark underline" href={telHref(settings.primaryPhone)}>
          {settings.primaryPhone}
        </a>{" "}
        or email{" "}
        <a className="font-semibold text-brand-dark underline" href={`mailto:${settings.primaryEmail}`}>
          {settings.primaryEmail}
        </a>
        .
      </p>
      <span className="rounded bg-ink px-3 py-1 text-xs font-medium text-white">
        Data source: {source === "supabase" ? "Supabase ✓" : "fallback (Supabase not connected)"}
      </span>
    </main>
  );
}
