"use client";

import React from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TeamCard, type TeamMember } from "@/components/ui/TeamCard";

const CORE_TEAM: TeamMember[] = [
  {
    id: "sangeetha",
    name: "DR. SANGEETHA K. PRATHAP",
    role: "Faculty Coordinator",
    department: "School of Management Studies",
    avatar: "/assets/bg-sms-campus.jpg",
  },
  {
    id: "aravind",
    name: "ARAVIND S. NAIR",
    role: "Student Chairman",
    department: "School of Management Studies",
    avatar: "/assets/bg-kochi-sunset.jpg",
  },
  {
    id: "megha",
    name: "MEGHA ELSA JACOB",
    role: "General Secretary",
    department: "School of Management Studies",
    avatar: "/assets/bg-kochi-hero.jpg",
  },
  {
    id: "roshan",
    name: "ROSHAN VARGHESE",
    role: "Treasurer",
    department: "School of Management Studies",
    avatar: "/assets/bg-sms-campus.jpg",
  },
];

export function TeamSection() {
  return (
    <section
      id="team"
      className="relative z-10 w-full bg-[#0B0516] px-6 py-16 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <SectionHeader title="MEET THE ORGANIZERS • THE CORE TEAM" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_TEAM.map((member) => (
            <TeamCard key={member.id} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
}
