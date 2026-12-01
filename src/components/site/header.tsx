import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { getSiteSettings, telHref } from "@/lib/site-settings";
import { ActiveNavBar, NavBar } from "./nav-bar";

export async function Header() {
  const { settings } = await getSiteSettings();
  const phoneProps = { phone: settings.primaryPhone, phoneHref: telHref(settings.primaryPhone) };

  return (
    <header className="sticky top-0 z-40">
      {/* Contact bar (tablet and up) */}
      <div className="hidden bg-ink text-sm text-white/80 md:block">
        <Container className="flex h-10 items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <a href={phoneProps.phoneHref} className="inline-flex items-center gap-2 hover:text-white">
              <Phone aria-hidden className="size-3.5 text-brand-light" />
              {settings.primaryPhone}
            </a>
            <a href={`mailto:${settings.primaryEmail}`} className="inline-flex items-center gap-2 hover:text-white">
              <Mail aria-hidden className="size-3.5 text-brand-light" />
              {settings.primaryEmail}
            </a>
          </div>
          <span className="inline-flex items-center gap-2">
            <MapPin aria-hidden className="size-3.5 text-brand-light" />
            Nairobi, Kenya
          </span>
        </Container>
      </div>

      <div className="relative border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
        <Container className="flex h-[4.5rem] items-center justify-between gap-4">
          <Link href="/" className="shrink-0" aria-label={`${settings.companyName} home`}>
            <Image
              src="/brand/logo-color.png"
              alt={settings.companyName}
              width={167}
              height={50}
              loading="eager"
              className="h-9 w-auto sm:h-10"
            />
          </Link>
          <Suspense fallback={<NavBar pathname={null} {...phoneProps} />}>
            <ActiveNavBar {...phoneProps} />
          </Suspense>
        </Container>
      </div>
    </header>
  );
}
