import Image from "next/image";
import { clients } from "@/content/site";

/** Grid of client logos on white tiles (logos keep their own colours). */
export function ClientLogos({ limit }: { limit?: number }) {
  const list = limit ? clients.slice(0, limit) : clients;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
      {list.map((c) => (
        <li
          key={c.logo}
          className="flex h-24 items-center justify-center rounded-lg border border-line bg-white p-4 sm:h-28"
        >
          <Image
            src={`/clients/${c.logo}`}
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
