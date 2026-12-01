"use client";

import React from "react";
import {
  FileText,
  Cpu,
  UserCheck,
  CheckCircle,
  Unlock,
  ArrowRight,
} from "lucide-react";

export function HowItWorksSection() {
  const steps = [
    {
      num: "01",
      icon: FileText,
      title: "Report Belonging",
      desc: "Submit your lost or found item in under 2 minutes. Add images, location, category, and private distinguishing secrets kept safely hidden from public view.",
      color: "bg-[#EEF4F0] text-[#286B65] border-[#C8E2DE]",
    },
    {
      num: "02",
      icon: Cpu,
      title: "65–25–10 AI Analysis",
      desc: "FINDR compares 65% multimodal vision embeddings, 25% structured attributes (color, brand, wear), and 10% campus location context to score potential pairings.",
      color: "bg-[#EAF3F2] text-[#286B65] border-[#C8E2DE]",
    },
    {
      num: "03",
      icon: UserCheck,
      title: "Human Staff Review",
      desc: "No automated leak of information. Campus supervisors inspect candidate pairings to ensure credibility before notifying the involved students.",
      color: "bg-[#FEF7EB] text-[#B57E24] border-[#FAD9B5]",
    },
    {
      num: "04",
      icon: CheckCircle,
      title: "Ownership Verification",
      desc: "The student who lost the item confirms the candidate and provides private proof (hidden marks, stickers, engraving) verified by staff.",
      color: "bg-[#EAF5EE] text-[#2B7855] border-[#BFE3D0]",
    },
    {
      num: "05",
      icon: Unlock,
      title: "Safe Return & Reunion",
      desc: "Once verified, authorized contact details unlock on FINDR for both parties to coordinate a safe on-campus return. Case is resolved happily.",
      color: "bg-[#F3F0FA] text-[#645598] border-[#DCD4EE]",
    },
  ];

  return (
    <section id="how-it-works" className="w-full border-t border-[#E4E8E2] bg-[#FFFFFF] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="mx-auto max-w-[1400px]">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="rounded-full border border-[#E4E8E2] bg-[#EEF4F0] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#286B65]">
            A Clear, Reassuring Journey
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#263331]">
            How FINDR Works
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#697773]">
            From the moment you report an item to the moment it is back in your hands,
            every step is transparent, secure, and actively supervised.
          </p>
        </div>

        {/* ── Desktop Layout (1200px+): EXACTLY 5 Cards in 1 Single Horizontal Row with 4 Connectors ── */}
        <div className="mt-12 sm:mt-16 hidden xl:grid xl:grid-cols-5 xl:gap-4 2xl:gap-5 items-stretch w-full">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={s.num} className="relative flex flex-col h-full min-w-0">
                <div className="group flex-1 flex flex-col justify-between rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#286B65]/40 hover:bg-[#FFFFFF] hover:shadow-md">
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <span className="font-mono text-xs font-bold text-[#8C9995] tracking-wide">{s.num}</span>
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${s.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <h3 className="text-[15px] font-bold text-[#263331] tracking-tight leading-snug">{s.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#697773]">{s.desc}</p>
                  </div>
                </div>

                {/* 4 Precise Inter-Card Connectors (between 01-02, 02-03, 03-04, 04-05) */}
                {idx < steps.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 2xl:-right-3.5 top-1/2 -translate-y-1/2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E4E8E2] shadow-sm text-[#286B65]"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Responsive Track (<1200px): Smooth Horizontal Touch Track with Native Scroll Snapping ── */}
        <div className="mt-10 sm:mt-12 xl:hidden w-full overflow-hidden">
          <div
            tabIndex={0}
            role="region"
            aria-label="How FINDR Works Steps"
            className="flex items-stretch gap-4 overflow-x-auto pb-4 pt-2 -mx-4 sm:-mx-6 px-4 sm:px-6 scroll-smooth snap-x snap-mandatory focus:outline-none focus:ring-2 focus:ring-[#286B65]/30 rounded-2xl"
            style={{
              WebkitOverflowScrolling: "touch",
              scrollPaddingLeft: "1rem",
              scrollPaddingRight: "1rem",
            }}
          >
            {steps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.num}
                  className="relative flex-none w-[275px] xs:w-[290px] sm:w-[320px] snap-start flex flex-col"
                >
                  <div className="group flex-1 flex flex-col justify-between rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] p-5 shadow-sm transition-all duration-300 hover:border-[#286B65]/40 hover:bg-[#FFFFFF] hover:shadow-md">
                    <div>
                      <div className="flex items-center justify-between mb-3.5">
                        <span className="font-mono text-xs font-bold text-[#8C9995] tracking-wide">{s.num}</span>
                        <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${s.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#263331] tracking-tight">{s.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#697773]">{s.desc}</p>
                    </div>
                  </div>

                  {/* Inter-card arrow visible between cards in horizontal scroll track */}
                  {idx < steps.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E4E8E2] shadow-sm text-[#286B65]"
                    >
                      <ArrowRight className="h-2.5 w-2.5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Swipe indicator hint for mobile touch users */}
          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#8C9995]">
            <span>Swipe or scroll horizontally to see all 5 steps</span>
            <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      </div>
    </section>
  );
}
