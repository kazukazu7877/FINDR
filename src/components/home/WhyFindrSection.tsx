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
      desc: "Lost-and-found reports stay in one place, so you don't have to search through multiple group chats or visit different offices.",
    },
    {
      icon: Sparkles,
      title: "AI-Assisted Matching",
      desc: "FINDR compares photos, descriptions, item details, and reported locations using its 65–25–10 scoring model to suggest possible matches.",
    },
    {
      icon: Lock,
      title: "Private Contact Details",
      desc: "Your phone number and email are not shown on public reports. Contact details are shared only after a claim has been verified by staff.",
    },
    {
      icon: UserCheck2,
      title: "Campus Staff Review",
      desc: "AI can suggest a match, but campus staff review every pairing and ownership claim before contact details are shared.",
    },
    {
      icon: Activity,
      title: "Report Tracking",
      desc: "Check your report's status at any time and see when campus staff are reviewing a match or need more details from you.",
    },
    {
      icon: Send,
      title: "In-App Updates",
      desc: "Get updates directly in your FINDR notification drawer whenever your report status changes or a possible match moves forward.",
    },
  ];

  return (
    <section id="why-findr" className="w-full border-t border-[#E4E8E2] bg-[#F7F7F2] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="mx-auto max-w-7xl">
        <div className="text-center max-w-3xl mx-auto">
          <span className="rounded-full border border-[#E4E8E2] bg-[#EEF4F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#286B65]">
            Built for Campus Trust
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#263331]">
            One place for campus lost and found
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#697773] leading-relaxed">
            Losing something on campus is frustrating. FINDR gives students one place to report
            lost or found items, follow possible matches, and work with campus staff to arrange a return.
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
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE] transition-colors duration-200 group-hover:bg-[#286B65] group-hover:text-white group-hover:border-[#286B65]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base sm:text-[17px] font-bold text-[#263331] tracking-tight">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#697773]">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
