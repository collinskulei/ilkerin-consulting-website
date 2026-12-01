import { rssFeed } from "@/lib/seo";
import type { Metadata } from "next";
import { Open_Sans, Poppins } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://ilkerinconsulting.com"),
  title: {
    default: "Ilkerin Consulting | Driving Excellence in the Digital Financial Sector",
    template: "%s | Ilkerin Consulting",
  },
  description:
    "Unlock growth and ensure regulatory compliance with Ilkerin Consulting. Trusted corporate finance, technology, and tax advisors for Africa's financial sector.",
  applicationName: "Ilkerin Consulting",
  alternates: { types: rssFeed },
  openGraph: {
    type: "website",
    siteName: "Ilkerin Consulting",
    locale: "en_KE",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false }, // phone links are explicit tel: links
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${openSans.variable} ${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
