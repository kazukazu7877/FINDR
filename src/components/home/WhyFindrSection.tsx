"use client";

import React from "react";
import {
  Compass,
  Sparkles,
  Lock,
  UserCheck2,
  Activity,
  Send,
} from "lucide-react";

export function WhyFindrSection() {
  const pillars = [
    {
      icon: Compass,
      title: "Centralized Campus Hub",
      desc: "No more asking across 10 disjointed WhatsApp groups or visiting security desks in 4 different blocks. Everything is organized in one official platform.",
    },
    {
      icon: Sparkles,
      title: "Multi-Factor AI Matching",
      desc: "Our verified 65-25-10 engine combines multimodal vision embeddings, physical attribute tokens, and campus geolocations for unmatched accuracy.",
    },
    {
      icon: Lock,
      title: "Strict Contact Privacy",
      desc: "Personal phone numbers, emails, and student IDs are never visible publicly. Contact information is only shared after official staff verification.",
    },
    {
      icon: UserCheck2,
      title: "Human Supervisory Check",
      desc: "AI suggests; campus supervisors verify. Every match and ownership claim is inspected by authorized university staff before item release.",
    },
    {
      icon: Activity,
      title: "Intelligent Report Tracker",
      desc: "You always know what's happening. Verified report tracking shows progress milestones, current review actions, and upcoming steps with official audit timestamps.",
    },
    {
      icon: Send,
      title: "Structured Verification Alerts",
      desc: "Updates are logged to your FINDR notification drawer whenever a candidate match is reviewed or confirmed, with optional email and SMS support.",
    },
  ];

  return (
    <section id="why-findr" className="w-full border-t border-[#E4E8E2] bg-[#F7F7F2] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="mx-auto max-w-7xl">
        <div className="text-center max-w-3xl mx-auto">
          <span className="rounded-full border border-[#E4E8E2] bg-[#EEF4F0] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#286B65]">
            Engineered for Campus Trust
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#263331]">
            Why University Campuses Need FINDR
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#697773]">
            A lost item isn&apos;t just an object—it&apos;s someone&apos;s dorm key, project laptop, or campus ID.
            We designed FINDR to make recovery fast, safe, and stress-free.
          </p>
        </div>

        <div className="mt-12 sm:mt-14 grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="group rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 sm:p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#286B65]/40 hover:shadow-md"
              >
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE] transition-colors duration-200 group-hover:bg-[#286B65] group-hover:text-white group-hover:border-[#286B65]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#263331] tracking-tight">{p.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#697773]">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
