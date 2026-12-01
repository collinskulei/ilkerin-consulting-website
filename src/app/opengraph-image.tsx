import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Default share image for every page that doesn't set its own (articles use their cover).
export const alt = "Ilkerin Consulting: driving excellence in the digital financial services sector";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Logo and brand fonts. Cached so the image is generated once at build, not per request. */
async function loadAssets() {
  "use cache";
  // Literal paths so only these three files are traced into the deployment.
  const [logo, semibold, regular] = await Promise.all([
    readFile(join(process.cwd(), "public/brand/logo-white.png")),
    readFile(join(process.cwd(), "assets/fonts/Poppins-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Poppins-Regular.ttf")),
  ]);
  // Strings survive the cache round-trip unchanged (binary buffers don't).
  return {
    logoSrc: `data:image/png;base64,${logo.toString("base64")}`,
    semibold: semibold.toString("base64"),
    regular: regular.toString("base64"),
  };
}

const toArrayBuffer = (base64: string) => {
  const b = Buffer.from(base64, "base64");
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};

export default async function OpenGraphImage() {
  const assets = await loadAssets();
  const { logoSrc } = assets;
  const semibold = toArrayBuffer(assets.semibold);
  const regular = toArrayBuffer(assets.regular);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#23282b",
          padding: "72px 80px",
          color: "#ffffff",
          fontFamily: "Poppins",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
        <img src={logoSrc} width={284} height={120} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 96, height: 8, background: "#f15a29", marginBottom: 32 }} />
          <div style={{ fontSize: 58, fontWeight: 600, lineHeight: 1.15, maxWidth: 980 }}>
            Driving excellence in the digital financial services sector
          </div>
          <div style={{ fontSize: 26, marginTop: 24, fontWeight: 400, color: "rgba(255,255,255,0.75)" }}>
            Tax and compliance · Corporate finance · Technology and data · People development
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Poppins", data: semibold, weight: 600, style: "normal" },
        { name: "Poppins", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
