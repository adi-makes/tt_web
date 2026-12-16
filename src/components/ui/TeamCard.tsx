import React from "react";
import { SocialLinks } from "./SocialLinks";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
}

export function TeamCard({ member }: { member: TeamMember }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#160B29]/80 p-3.5 shadow-[0_12px_32px_rgba(8,3,18,0.6)] backdrop-blur-md transition-colors hover:border-white/30">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#3D155F] via-[#8B266D] to-[#F28549]">
        <img
          src={member.avatar}
          alt={member.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="mt-4">
        <h3 className="font-[family-name:var(--font-anton)] text-lg tracking-[0.03em] text-white uppercase">
          {member.name}
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-white/75">
          {member.role}
        </p>
        <p className="text-[11px] text-white/50">{member.department}</p>
        <SocialLinks className="mt-3" />
      </div>
    </article>
  );
}
