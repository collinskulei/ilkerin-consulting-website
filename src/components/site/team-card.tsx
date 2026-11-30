import Image from "next/image";
import type { TeamMember } from "@/lib/team";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

export function TeamCard({ member }: { member: TeamMember }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <div className="relative aspect-[4/3] bg-surface-alt">
        {member.photoUrl ? (
          <Image
            src={member.photoUrl}
            alt={`Photo of ${member.name}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center" aria-hidden>
            <span className="flex size-24 items-center justify-center rounded-full bg-ink font-heading text-3xl font-semibold text-white">
              {initials(member.name)}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-semibold">{member.name}</h3>
        <p className="mt-1 text-sm font-semibold text-brand-dark">{member.role}</p>
        {member.bio && <p className="mt-3 text-sm text-muted">{member.bio}</p>}
        {member.linkedinUrl && (
          <a
            href={member.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto pt-4 text-sm font-semibold text-brand-dark hover:underline"
          >
            LinkedIn profile<span className="sr-only"> of {member.name} (opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}
