"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  MapPin,
  ScanSearch,
  Tags,
  GitCompareArrows,
  UserCheck,
} from "lucide-react";

interface LandingHeroProps {
  onGetStarted: () => void;
  onExplore: () => void;
}

interface ConvergenceSignal {
  id: string;
  label: string;
  sublabel: string;
  badge: string;
  badgeColor: string;
  icon: React.ElementType;
  detail: string;
  positionClass: string;
  lineCoords: { x1: string; y1: string };
  floatClass: string;
}

const CONVERGENCE_SIGNALS: ConvergenceSignal[] = [
  {
    id: "embedding",
    label: "Photos & Text",
    sublabel: "Multimodal vector",
    badge: "65% Weight",
    badgeColor: "text-[#645598] bg-[#F3F0FA] border-[#DCD4EE]",
    icon: ScanSearch,
    detail: "Gemini Embedding 2 encodes uploaded photos and text descriptions into 768-dimension vectors.",
    positionClass: "sm:left-0 sm:top-0",
    lineCoords: { x1: "22%", y1: "16%" },
    floatClass: "animate-signal-float-1",
  },
  {
    id: "attributes",
    label: "Item Attributes",
    sublabel: "Color, brand & features",
    badge: "25% Weight",
    badgeColor: "text-[#B57E24] bg-[#FEF7EB] border-[#FAD9B5]",
    icon: Tags,
    detail: "Compares extracted colors, material, brand, and visible features — weights renormalize if absent.",
    positionClass: "sm:right-0 sm:top-0",
    lineCoords: { x1: "78%", y1: "16%" },
    floatClass: "animate-signal-float-2",
  },
  {
    id: "location",
    label: "Campus Location",
    sublabel: "Zone & keyword context",
    badge: "10% Weight",
    badgeColor: "text-[#2B7855] bg-[#EAF5EE] border-[#BFE3D0]",
    icon: MapPin,
    detail: "Evaluates reported campus area keywords and proximity descriptions alongside visual cues.",
    positionClass: "sm:left-0 sm:bottom-0",
    lineCoords: { x1: "22%", y1: "84%" },
    floatClass: "animate-signal-float-3",
  },
  {
    id: "scope",
    label: "Opposite-Type Scope",
    sublabel: "Lost vs. Found filter",
    badge: "Category Match",
    badgeColor: "text-[#286B65] bg-[#EAF3F2] border-[#C8E2DE]",
    icon: GitCompareArrows,
    detail: "Compares only active opposite-type reports (Lost vs. Found) within the matching category.",
    positionClass: "sm:right-0 sm:bottom-0",
    lineCoords: { x1: "78%", y1: "84%" },
    floatClass: "animate-signal-float-4",
  },
];

const MOBILE_ORDER_CLASSES = ["order-1", "order-2", "order-4", "order-5"] as const;

const DEFAULT_CAPTION = "AI suggests potential candidates — staff verification is required before ownership confirmation.";

export function LandingHero({ onGetStarted, onExplore }: LandingHeroProps) {
  const [hoveredSignalId, setHoveredSignalId] = useState<string | null>(null);
  const [focusedSignalId, setFocusedSignalId] = useState<string | null>(null);
  const [pinnedSignalId, setPinnedSignalId] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeSignalId = hoveredSignalId ?? focusedSignalId ?? pinnedSignalId;
  const activeSignal = CONVERGENCE_SIGNALS.find((s) => s.id === activeSignalId) || null;
  const displayedCaption = activeSignal ? activeSignal.detail : DEFAULT_CAPTION;

  /* Mouse-only hover handler with 80ms leave debounce so rapid transitions never flicker or fight touch clicks */
  const handlePointerHover = useCallback((id: string | null) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if (id === null) {
      hoverTimeoutRef.current = setTimeout(() => {
        setHoveredSignalId(null);
      }, 80);
    } else {
      setHoveredSignalId(id);
    }
  }, []);

  /* Cleanup timeout on unmount */
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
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
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* ── Left Column: High-Impact Typography & Core Guarantees ── */}
          <div className="lg:col-span-7 z-10 w-full min-w-0">
            {/* Campus Trust Beacon */}
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 sm:px-4 py-1.5 text-xs text-[#263331] shadow-sm backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-[#286B65] shrink-0" />
              <span className="font-semibold tracking-wider uppercase text-[11px] sm:text-xs text-[#286B65]">
                AI-Assisted Candidate Matching
              </span>
              <span className="text-[#D2D9D0] hidden xs:inline">•</span>
              <span className="text-[#697773] text-[11px] sm:text-xs">Human Staff Supervised</span>
            </div>

            {/* Main Headline — Exact wording with exclamation point */}
            <h1 className="mt-5 sm:mt-7 text-[clamp(2.1rem,7.5vw,3.85rem)] lg:text-[4.25rem] xl:text-[4.5rem] font-extrabold tracking-tight text-[#263331] leading-[1.12] sm:leading-tight lg:leading-[1.06] break-words">
              Lost something on campus?{" "}
              <br className="hidden sm:inline" />
              <span className="text-[#286B65]">
                Let&apos;s help you find it!
              </span>
            </h1>

            {/* Supporting Prose — Human-centric copy */}
            <p className="mt-4 sm:mt-6 max-w-2xl text-base sm:text-lg lg:text-[1.2rem] leading-relaxed text-[#697773] break-words font-normal">
              Report an item you&apos;ve lost or found. FINDR compares reports to suggest possible matches, and campus staff review them before contact details are shared.
            </p>

            {/* CTAs — Confident 48-52px height */}
            <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 w-full">
              <button
                onClick={onGetStarted}
                className="group relative flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-[#286B65] px-7 sm:px-8 py-3.5 sm:py-4 text-base font-bold text-white shadow-md shadow-[#286B65]/20 transition-all duration-200 hover:bg-[#1F544F] hover:shadow-lg hover:shadow-[#286B65]/25 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#286B65] focus:ring-offset-2 min-h-[50px] sm:min-h-[52px]"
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
                className="flex w-full sm:w-auto items-center justify-center rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] px-7 sm:px-8 py-3.5 sm:py-4 text-base font-semibold text-[#263331] transition-all duration-200 hover:bg-[#EEF4F0] hover:border-[#91ADA0] hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-[#286B65]/30 focus:ring-offset-2 min-h-[50px] sm:min-h-[52px] shadow-sm"
              >
                How It Works
              </a>
            </div>

            {/* 3 Core Trust Guarantees — Enhanced visual presence */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-3.5 sm:gap-4 border-t border-[#E4E8E2] pt-7 sm:pt-9 sm:grid-cols-3 w-full">
              <div className="flex items-center gap-3.5 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 sm:p-4 transition-all duration-200 hover:border-[#91ADA0] hover:shadow-sm min-w-0 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-[#263331] tracking-tight">Private & Secure</h4>
                  <p className="text-xs text-[#697773] mt-0.5">Contact details stay hidden</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 sm:p-4 transition-all duration-200 hover:border-[#91ADA0] hover:shadow-sm min-w-0 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                  <Cpu className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-[#263331] tracking-tight">65–25–10 AI Engine</h4>
                  <p className="text-xs text-[#697773] mt-0.5">Photo, detail & location cues</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 sm:p-4 transition-all duration-200 hover:border-[#91ADA0] hover:shadow-sm min-w-0 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-[#263331] tracking-tight">Staff Supervised</h4>
                  <p className="text-xs text-[#697773] mt-0.5">Reviewed before handover</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Column: Explanatory AI Signal Convergence Visual ── */}
          <div className="lg:col-span-5 w-full min-w-0 mt-6 lg:mt-0">
            <div className="relative mx-auto flex flex-col justify-between w-full max-w-[530px] sm:h-[500px] rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 sm:p-6 shadow-xl shadow-black/4 overflow-hidden">
              {/* Architectural Concentric Geometry */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center sm:-translate-y-6">
                <div className="h-[270px] w-[270px] sm:h-[370px] sm:w-[370px] rounded-full border border-[#E4E8E2]/80" />
                <div className="absolute h-52 w-52 sm:h-72 sm:w-72 rounded-full border border-dashed border-[#91ADA0]/35 animate-[spin_60s_linear_infinite]" />
                <div className="absolute h-36 w-36 sm:h-48 sm:w-48 rounded-full border border-[#E4E8E2]" />
                <div className="absolute h-20 w-20 sm:h-28 sm:w-28 rounded-full bg-[#286B65]/5 animate-pulse-slow" />
              </div>

              {/* Convergence Canvas: 2-1-2 Flow on Mobile, Radial Constellation on sm+ */}
              <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:block sm:flex-1">
                {/* Connecting Signal Vectors (sm+ radial lines) */}
                <svg className="pointer-events-none hidden sm:block absolute inset-0 h-full w-full" aria-hidden="true">
                  {CONVERGENCE_SIGNALS.map((sig) => {
                    const isActive = activeSignalId === sig.id;
                    return (
                      <line
                        key={sig.id}
                        x1={sig.lineCoords.x1}
                        y1={sig.lineCoords.y1}
                        x2="50%"
                        y2="50%"
                        stroke={isActive ? "rgba(40, 107, 101, 0.7)" : "rgba(40, 107, 101, 0.22)"}
                        strokeWidth={isActive ? "2" : "1.5"}
                        strokeDasharray="4 4"
                        className="transition-all duration-300 ease-out"
                      />
                    );
                  })}
                </svg>

                {/* Central Hub Node: FINDR Multimodal Core */}
                <div className="order-3 col-span-2 mx-auto my-1 sm:order-none sm:my-0 sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-20 flex flex-col items-center justify-center rounded-2xl bg-[#286B65] px-4 py-3 sm:px-5 sm:py-3.5 text-center shadow-lg shadow-[#286B65]/25 w-fit min-w-[155px]">
                  <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur shadow-inner">
                    <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                  </div>
                  <span className="mt-1.5 sm:mt-2 text-xs sm:text-[13px] font-extrabold uppercase tracking-widest text-white">
                    FINDR AI CORE
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#E6F0EE] mt-0.5">
                    Potential Match Scoring
                  </span>
                </div>

                {/* Genuine Matching Signal Nodes — floating wrapper + interactive inner */}
                {CONVERGENCE_SIGNALS.map((signal, idx) => {
                  const IconComponent = signal.icon;
                  const isActive = activeSignalId === signal.id;
                  const isPinned = pinnedSignalId === signal.id;
                  const mobileOrderClass = MOBILE_ORDER_CLASSES[idx];
                  return (
                    /* Outer wrapper: handles floating animation */
                    <div
                      key={signal.id}
                      className={`${mobileOrderClass} sm:order-none sm:absolute ${signal.positionClass} sm:w-[205px] z-20 ${signal.floatClass}`}
                    >
                      {/* Inner button: handles hover/focus/active states without conflicting transforms */}
                      <button
                        type="button"
                        aria-pressed={isPinned}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") handlePointerHover(signal.id);
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === "mouse") handlePointerHover(null);
                        }}
                        onFocus={() => setFocusedSignalId(signal.id)}
                        onBlur={() => setFocusedSignalId(null)}
                        onClick={() => setPinnedSignalId((prev) => (prev === signal.id ? null : signal.id))}
                        className={`w-full flex items-center gap-2.5 rounded-2xl border bg-[#FFFFFF] p-2.5 sm:p-3 text-left shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#286B65]/40 transition-all duration-200 ease-out ${
                          isActive
                            ? "border-[#286B65]/60 shadow-md -translate-y-0.5 scale-[1.02]"
                            : "border-[#E4E8E2] hover:border-[#91ADA0] hover:shadow-md hover:-translate-y-0.5"
                        }`}
                      >
                        <div className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200 ${
                          isActive
                            ? "bg-[#286B65] text-white border-[#286B65]"
                            : "bg-[#EEF4F0] text-[#286B65] border-[#C8E2DE]"
                        }`}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-[13px] font-bold text-[#263331] leading-tight whitespace-normal break-words">
                            {signal.label}
                          </p>
                          <p className="text-[10px] sm:text-[11px] text-[#697773] mt-0.5 whitespace-normal">
                            {signal.sublabel}
                          </p>
                          <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold border ${signal.badgeColor} whitespace-nowrap`}>
                            {signal.badge}
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Human Verification Notice / Interactive Signal Caption — smooth crossfade */}
              <div className="relative z-20 mt-3.5 sm:mt-4 flex items-start gap-2.5 rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] px-3.5 py-2.5 sm:py-3 text-left min-h-[52px]">
                <UserCheck className="h-4 w-4 shrink-0 text-[#286B65] mt-0.5" />
                <p
                  key={activeSignalId ?? "default"}
                  className="text-xs sm:text-[12px] leading-snug text-[#3D4D4A] animate-caption-enter"
                >
                  {displayedCaption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
