import type { Metadata } from "next";
import { MorphScene } from "@/components/motion/morph-scene";
import { MockHomeSections } from "../mock-home-sections";

// Second animation mock: "One Object, Six Forms". One object morphs through the capabilities and
// becomes the business. Not linked, not in the sitemap, not indexed.
export const metadata: Metadata = {
  title: "Home page with morph animation (mock)",
  robots: { index: false, follow: false },
};

export default function MorphHomeMock() {
  return (
    <>
      {/* Hero: each scroll morphs the object into its next form and brings in the matching piece of
             the home page (heading, navigator, the four capabilities, free consultation). */}
      <MorphScene />
      <MockHomeSections />
    </>
  );
}
