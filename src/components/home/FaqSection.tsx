"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "How does FINDR protect my personal phone number and email?",
      a: "Personal details (mobile number, student email, academic section) are never exposed publicly on campus browse boards or unauthenticated APIs. Only after an ownership claim is verified and authorized by campus staff do the two involved students receive authorized contact details to coordinate return.",
    },
    {
      q: "What should I do if I see my belonging in 'Browse Campus Reports'?",
      a: "Click 'This Might Be Mine' on the found item card. This opens an ownership claim form where you provide private identifying details (such as a unique sticker, engraving, scratch, or contents). Campus supervisors review your submission before unlocking communication.",
    },
    {
      q: "How does FINDR's 65–25–10 AI matching system work?",
      a: "FINDR computes a weighted composite similarity score: 65% from Google Gemini Embedding 2 multimodal vectors, 25% from structured visual attributes (color, brand, wear, category), and 10% from campus location proximity. High-scoring candidates are flagged for Staff Review.",
    },
    {
      q: "What if I don't have a photograph of the item I lost?",
      a: "Photos are completely optional for lost reports! You can provide a detailed text description, brand, color, last known campus location, and private distinguishing secrets. The AI engine embeds textual descriptions and compares them against photos submitted by finders.",
    },
    {
      q: "Who verifies claims and what happens if someone makes a false claim?",
      a: "All candidate matches and manual claims require human staff supervision. Staff members review the claimant's private identifying details against the item. If someone submits a false claim without verifiable evidence, staff rejects the claim and audits the incident.",
    },
    {
      q: "How will I know if staff finds a candidate match for my report?",
      a: "Whenever staff approves a candidate match or updates a claim decision, FINDR records an in-app notification in your alert drawer (and supports optional email and SMS delivery when configured) so you can inspect the details and respond.",
    },
  ];

  return (
    <section id="faqs" className="w-full border-t border-[#E4E8E2] bg-[#FFFFFF] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span className="rounded-full border border-[#E4E8E2] bg-[#EEF4F0] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#286B65]">
            Common Questions
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#263331]">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#697773]">
            Everything you need to know about campus privacy, AI matching, and safe recovery.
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
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between p-4 sm:p-5 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#286B65]/30 min-h-[48px] hover:bg-[#EEF4F0] transition-colors duration-200"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#263331] pr-4">{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#286B65] transition-transform duration-250 ease-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 text-sm leading-relaxed text-[#697773] border-t border-[#E4E8E2] bg-[#FFFFFF]">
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
