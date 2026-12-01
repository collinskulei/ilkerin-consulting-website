import Image from "next/image";
import { getClients } from "@/lib/showcase";

/** Grid of client logos on white tiles (logos keep their own colours). */
export async function ClientLogos({ limit }: { limit?: number }) {
  const all = await getClients();
  const list = limit ? all.slice(0, limit) : all;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
      {list.map((c) => (
        <li
          key={c.id}
          className="flex h-24 items-center justify-center rounded-lg border border-line bg-white p-4 sm:h-28"
        >
          <Image
            src={c.logoUrl}
            alt={c.name}
            width={240}
            height={120}
            sizes="(min-width: 1024px) 200px, 45vw"
            className="max-h-full w-auto object-contain"
          />
        </li>
      ))}
    </ul>
  );
}
