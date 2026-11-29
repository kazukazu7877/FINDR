"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Key,
  Briefcase,
  Headphones,
  CreditCard,
  CheckCircle2,
  MapPin,
  Radio,
} from "lucide-react";

interface LandingHeroProps {
  onGetStarted: () => void;
  onExplore: () => void;
}

interface TelemetryItem {
  id: string;
  name: string;
  icon: React.ElementType;
  location: string;
  status: string;
  statusColor: string;
  x: string;
  y?: string;
  delay: string;
}

const CAMPUS_ITEMS: TelemetryItem[] = [
  {
    id: "backpack",
    name: "Laptop Backpack",
    icon: Briefcase,
    location: "CS Block 3rd Floor",
    status: "AI Candidate Match",
    statusColor: "text-[#645598] bg-[#F3F0FA] border-[#DCD4EE]",
    x: "left-2 top-3 sm:left-6 sm:top-8",
    delay: "animate-float-slow",
  },
  {
    id: "buds",
    name: "Sony ANC Buds",
    icon: Headphones,
    location: "Central Library",
    status: "Staff Verified",
    statusColor: "text-[#B57E24] bg-[#FEF7EB] border-[#FAD9B5]",
    x: "right-2 top-5 sm:right-6 sm:top-12",
    delay: "animate-float-delayed",
  },
  {
    id: "keys",
    name: "Hostel Room Keys",
    icon: Key,
    location: "Hostel Block B",
    status: "Reunited Safely",
    statusColor: "text-[#2B7855] bg-[#EAF5EE] border-[#BFE3D0]",
    x: "left-2 bottom-5 sm:left-10 sm:bottom-12",
    delay: "animate-float-delayed",
  },
  {
    id: "idcard",
    name: "Student ID Card",
    icon: CreditCard,
    location: "Cafeteria Quad",
    status: "Verified Handover",
    statusColor: "text-[#286B65] bg-[#EAF3F2] border-[#C8E2DE]",
    x: "right-2 bottom-3 sm:right-8 sm:bottom-10",
    delay: "animate-float-slow",
  },
];

const TELEMETRY_FEED = [
  "Signal verified: HP Laptop in Central Library Reading Room",
  "Staff authorized: Dorm key handover at Security Desk A",
  "High-confidence candidate match logged: CS Quad Entrance",
  "Verified recovery: Blue Hydro Flask safely returned to student",
];

export function LandingHero({ onGetStarted, onExplore }: LandingHeroProps) {
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [feedIndex, setFeedIndex] = useState(0);

  // Rotate telemetry updates smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setFeedIndex((prev) => (prev + 1) % TELEMETRY_FEED.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="home" className="relative min-h-[90svh] w-full overflow-hidden bg-[#F7F7F2] px-4 py-12 sm:px-6 md:py-20 lg:px-8 scroll-mt-20">
      {/* ── Ambient Soft Warm Lighting Orbs ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-16 h-[300px] w-[300px] sm:h-[500px] sm:w-[500px] -translate-x-1/2 rounded-full bg-[#286B65]/8 blur-[100px] sm:blur-[140px] animate-pulse-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 sm:right-10 top-1/3 h-[320px] w-[320px] sm:h-[550px] sm:w-[550px] rounded-full bg-[#91ADA0]/15 blur-[110px] sm:blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 h-60 w-60 sm:h-80 sm:w-80 -translate-x-1/2 rounded-full bg-[#E8BC70]/12 blur-[100px] sm:blur-[130px]"
      />

      {/* Subtle Ambient Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.4] bg-[linear-gradient(to_right,#E4E8E2_1px,transparent_1px),linear-gradient(to_bottom,#E4E8E2_1px,transparent_1px)] bg-[size:4rem_4rem]"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* ── Left Column: High-Impact Typography & Core Guarantees ── */}
          <div className="lg:col-span-7 z-10 w-full min-w-0">
            {/* Campus Trust Beacon */}
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#E4E8E2] bg-[#FFFFFF] px-3 sm:px-4 py-1.5 text-xs text-[#263331] shadow-sm backdrop-blur-md">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2B7855] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2B7855]" />
              </span>
              <span className="font-semibold tracking-wider uppercase text-[10px] sm:text-[11px] text-[#286B65]">
                Campus AI Intelligence Active
              </span>
              <span className="text-[#D2D9D0] hidden xs:inline">•</span>
              <span className="text-[#697773] text-[10px] sm:text-xs">Human Staff Supervised</span>
            </div>

            {/* Main Headline */}
            <h1 className="mt-4 sm:mt-6 text-[clamp(1.75rem,7vw,3.75rem)] lg:text-[4.2rem] font-extrabold tracking-tight text-[#263331] leading-[1.14] sm:leading-tight lg:leading-[1.08] break-words">
              Lost something on campus?{" "}
              <br className="hidden sm:inline" />
              <span className="text-[#286B65]">
                Let&apos;s help you find it.
              </span>
            </h1>

            {/* Supporting Prose */}
            <p className="mt-3.5 sm:mt-6 max-w-2xl text-sm sm:text-base leading-relaxed text-[#697773] sm:text-lg break-words">
              FINDR connects lost and found belongings across campus using intelligent multimodal
              AI matching and human supervisory verification — bringing recovery into one seamless platform.
            </p>

            {/* Interactive Live Telemetry Ticker */}
            <div className="mt-4 sm:mt-6 flex items-center gap-2.5 sm:gap-3 rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] px-3 sm:px-4 py-2 sm:py-2.5 w-full max-w-xl min-w-0 shadow-sm">
              <Radio className="h-4 w-4 text-[#286B65] animate-pulse shrink-0" />
              <div className="overflow-hidden min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs text-[#263331] truncate transition-all duration-500">
                  <span className="text-[#286B65] font-semibold uppercase tracking-wider text-[10px] sm:text-[11px] mr-1.5 shrink-0">
                    Live Feed:
                  </span>
                  {TELEMETRY_FEED[feedIndex]}
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-6 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full">
              <button
                onClick={onGetStarted}
                className="group relative flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-[#286B65] px-6 sm:px-8 py-3.5 sm:py-4 text-sm font-bold text-white shadow-md shadow-[#286B65]/20 transition-all duration-200 hover:bg-[#1F544F] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#286B65] min-h-[48px]"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  onExplore();
                }}
                className="flex w-full sm:w-auto items-center justify-center rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] px-6 sm:px-7 py-3.5 sm:py-4 text-sm font-semibold text-[#263331] transition-all duration-200 hover:bg-[#EEF4F0] hover:border-[#91ADA0] focus:outline-none min-h-[48px] shadow-sm"
              >
                How It Works
              </a>
            </div>

            {/* 3 Core Trust Guarantees */}
            <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-3 sm:gap-4 border-t border-[#E4E8E2] pt-6 sm:pt-8 sm:grid-cols-3 w-full">
              <div className="flex items-center gap-3 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 sm:p-3.5 transition hover:border-[#91ADA0] min-w-0 shadow-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-xs font-semibold text-[#263331]">Private & Secure</h4>
                  <p className="text-[11px] sm:text-xs text-[#697773]">Zero public contact leakage</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 sm:p-3.5 transition hover:border-[#91ADA0] min-w-0 shadow-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                  <Cpu className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-xs font-semibold text-[#263331]">65–25–10 AI Engine</h4>
                  <p className="text-[11px] sm:text-xs text-[#697773]">Multimodal vision + context</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 sm:p-3.5 transition hover:border-[#91ADA0] min-w-0 shadow-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-xs font-semibold text-[#263331]">Staff Supervised</h4>
                  <p className="text-[11px] sm:text-xs text-[#697773]">Verified campus handovers</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Column: Interactive Campus Belonging Convergence Visual ── */}
          <div className="lg:col-span-5 w-full min-w-0 mt-8 lg:mt-0">
            <div className="relative mx-auto flex h-[350px] sm:h-[420px] lg:h-[460px] w-full max-w-[480px] items-center justify-center rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 sm:p-6 shadow-xl shadow-black/4 overflow-hidden">
              {/* Radar Discovery Scanning Grid & Concentric Waves */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-[270px] w-[270px] sm:h-[380px] sm:w-[380px] rounded-full border border-[#E4E8E2] animate-radar-sweep" />
                <div className="absolute h-56 w-56 sm:h-72 sm:w-72 rounded-full border border-dashed border-[#91ADA0]/30 animate-spin [animation-duration:50s]" />
                <div className="absolute h-40 w-40 sm:h-52 sm:w-52 rounded-full border border-[#E4E8E2]" />
                <div className="absolute h-24 w-24 sm:h-32 sm:w-32 rounded-full border border-[#286B65]/30 bg-[#286B65]/5 animate-radar-ping" />
              </div>

              {/* Connecting Signal Vectors */}
              <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                <line x1="20%" y1="20%" x2="50%" y2="50%" stroke="rgba(40, 107, 101, 0.2)" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="80%" y1="22%" x2="50%" y2="50%" stroke="rgba(40, 107, 101, 0.2)" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="22%" y1="80%" x2="50%" y2="50%" stroke="rgba(40, 107, 101, 0.2)" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="78%" y1="78%" x2="50%" y2="50%" stroke="rgba(40, 107, 101, 0.2)" strokeWidth="1.5" strokeDasharray="4 4" />
              </svg>

              {/* Central Hub Node: FINDR Multimodal Core */}
              <div className="relative z-10 flex flex-col items-center justify-center rounded-2xl bg-[#286B65] p-3 sm:p-5 text-center shadow-lg shadow-[#286B65]/25 transition-transform duration-300 hover:scale-105 cursor-pointer">
                <div className="relative flex h-10 w-10 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur shadow-inner">
                  <Sparkles className="h-5 w-5 sm:h-7 sm:w-7 text-white" />
                  <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5 sm:h-3 sm:w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-emerald-400" />
                  </span>
                </div>
                <span className="mt-1.5 sm:mt-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-white">
                  FINDR AI CORE
                </span>
                <span className="text-[9px] sm:text-[10px] text-[#E6F0EE] mt-0.5">
                  65-25-10 Convergence
                </span>
              </div>

              {/* Floating Campus Belonging Telemetry Cards */}
              {CAMPUS_ITEMS.map((item) => {
                const IconComponent = item.icon;
                const isHovered = activeItem === item.id;
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => setActiveItem(item.id)}
                    onMouseLeave={() => setActiveItem(null)}
                    className={`absolute ${item.x} ${item.delay} z-20 flex items-center gap-1.5 sm:gap-2.5 rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-1.5 sm:p-3 max-w-[135px] sm:max-w-none shadow-md transition-all duration-300 cursor-pointer ${
                      isHovered
                        ? "scale-105 sm:scale-110 border-[#286B65]/60 shadow-lg"
                        : "hover:scale-105 hover:border-[#91ADA0]"
                    }`}
                  >
                    <div className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                      <IconComponent className="h-3 w-3 sm:h-4 sm:w-4" />
                    </div>
                    <div className="text-left min-w-0">
                      <p className="text-[10px] sm:text-xs font-bold text-[#263331] leading-tight truncate">{item.name}</p>
                      <p className="text-[8px] sm:text-[10px] text-[#697773] flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="h-2 w-2 sm:h-2.5 sm:w-2.5 text-[#286B65] shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                      <span className={`mt-0.5 sm:mt-1 inline-block rounded px-1.5 py-0.2 text-[7px] sm:text-[9px] font-semibold border ${item.statusColor} whitespace-nowrap`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
