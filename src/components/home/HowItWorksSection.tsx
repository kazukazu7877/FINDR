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
    <section id="how-it-works" className="w-full border-t border-[#E4E8E2] bg-[#FFFFFF] py-14 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="mx-auto max-w-7xl">
        <div className="text-center max-w-3xl mx-auto">
          <span className="rounded-full border border-[#E4E8E2] bg-[#EEF4F0] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#286B65]">
            A Clear, Reassuring Journey
          </span>
          <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#263331]">
            How FINDR Works
          </h2>
          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#697773]">
            From the moment you report an item to the moment it is back in your hands,
            every step is transparent, secure, and actively supervised.
          </p>
        </div>

        <div className="mt-10 sm:mt-16 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-5">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="group relative flex flex-col justify-between rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] p-4 sm:p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#286B65]/40 hover:bg-[#FFFFFF] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <span className="font-mono text-xs font-bold text-[#8C9995]">{s.num}</span>
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${s.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-[#263331]">{s.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#697773]">{s.desc}</p>
                </div>

                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-[#91ADA0]">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
