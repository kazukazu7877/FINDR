"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "How does FINDR protect my personal phone number and email?",
      a: "Your phone number, email, and academic details are never shown on public report boards. Contact details are shared with the other party only after campus staff verify and approve an ownership claim.",
    },
    {
      q: "What should I do if I see my belonging in 'Browse Campus Reports'?",
      a: "Click 'This Might Be Mine' on the found item card. You will be asked for private details that only the owner would know (such as a sticker, engraving, scratch, or contents), which campus staff review before unlocking contact details.",
    },
    {
      q: "How does FINDR's 65–25–10 AI matching system work?",
      a: "FINDR scores candidate pairs using 65% photo and text similarity (via Gemini Embedding 2), 25% item attributes (color, brand, material, and features), and 10% campus location context. High-scoring candidates are sent to campus staff for review.",
    },
    {
      q: "What if I don't have a photograph of the item I lost?",
      a: "Photos are optional for lost reports. You can submit a text description, brand, color, last known campus location, and private identifying details. FINDR compares your description against photos and details submitted by finders.",
    },
    {
      q: "Who verifies claims and what happens if someone makes a false claim?",
      a: "Campus staff review every candidate match and ownership claim. They check the claimant's private identifying details against the reported item and reject claims that lack verifiable proof.",
    },
    {
      q: "How will I know if staff finds a candidate match for my report?",
      a: "Whenever staff review a candidate match or update a claim decision, FINDR adds an update to your in-app notification drawer so you can check the details and respond.",
    },
  ];

  return (
    <section id="faqs" className="w-full border-t border-[#E4E8E2] bg-[#FFFFFF] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span className="rounded-full border border-[#E4E8E2] bg-[#EEF4F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#286B65]">
            Common Questions
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#263331]">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#697773] leading-relaxed">
            Clear answers on privacy, AI-assisted matching, and how campus returns work.
          </p>
        </div>

        <div className="mt-10 sm:mt-12 space-y-3">
          {faqs.map((f, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={f.q}
                className={`rounded-2xl border bg-[#F7F7F2] overflow-hidden shadow-sm transition-colors duration-200 ${
                  isOpen ? "border-[#91ADA0]/60" : "border-[#E4E8E2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${i}`}
                  className="flex w-full items-center justify-between p-4 sm:p-5 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#286B65]/30 min-h-[52px] hover:bg-[#EEF4F0] transition-colors duration-200 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#263331] pr-4">{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#286B65] transition-transform duration-250 ease-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  id={`faq-panel-${i}`}
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 text-sm leading-relaxed text-[#697773] border-t border-[#E4E8E2] bg-[#FFFFFF]">
                      {f.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
