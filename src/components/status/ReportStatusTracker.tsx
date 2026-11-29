"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  Sparkles,
  ChevronRight,
  Info,
  Calendar,
  MapPin,
  Tag,
  Check,
  Radio,
} from "lucide-react";
import { Report, Match, Claim } from "@/types/database";

interface ReportStatusTrackerProps {
  report: Report;
  match?: Match | null;
  claim?: Claim | null;
  className?: string;
  onViewMatch?: () => void;
  onViewClaim?: () => void;
}

export function ReportStatusTracker({
  report,
  match,
  claim,
  className = "",
  onViewMatch,
  onViewClaim,
}: ReportStatusTrackerProps) {
  const [activeTab, setActiveTab] = useState<"progress" | "details" | "activity">("progress");

  // Determine actual lifecycle milestone based on real database records
  const isLost = report.type === "lost";
  const status = report.status;
  const matchStatus = match?.status;
  const claimStatus = claim?.status;

  let currentStep = 1;
  let statusBadgeLabel = "Submitted & Active";
  let statusBadgeColor = "bg-[#EAF3F2] text-[#286B65] border-[#C8E2DE]";
  let currentActionTitle = "Scanning Campus Reports";
  let currentActionDesc =
    "FINDR AI has recorded your submission and is actively scanning campus records using 65-25-10 multimodal embeddings.";
  let nextActionDesc =
    "When a potential match or claim is identified, campus supervisors will review it before notifying you.";

  if (status === "resolved") {
    currentStep = 5;
    statusBadgeLabel = "Belonging Recovered";
    statusBadgeColor = "bg-[#EAF5EE] text-[#2B7855] border-[#BFE3D0]";
    currentActionTitle = "Case Successfully Resolved";
    currentActionDesc =
      "This report has been marked as recovered and safely reunited with its owner on campus.";
    nextActionDesc = "No further action needed. Thank you for using FINDR!";
  } else if (status === "matched" || matchStatus === "confirmed" || claimStatus === "approved") {
    currentStep = 4;
    statusBadgeLabel = "Verified Match Available";
    statusBadgeColor = "bg-[#EAF5EE] text-[#2B7855] border-[#BFE3D0]";
    currentActionTitle = "Staff Verified & Contact Authorized";
    currentActionDesc =
      "Ownership has been officially verified by campus supervisors. Handover authorization is active.";
    nextActionDesc =
      "Coordinate directly with the student or visit the campus supervisor desk for item handover.";
  } else if (matchStatus === "investigating" || claimStatus === "pending") {
    currentStep = 3;
    statusBadgeLabel = "Staff Review Active";
    statusBadgeColor = "bg-[#FEF6EE] text-[#B86B1E] border-[#FAD9B5]";
    currentActionTitle = "Supervisory Verification in Progress";
    currentActionDesc =
      claimStatus === "pending"
        ? "An ownership claim has been submitted and is currently being inspected by campus staff."
        : "A candidate pair has been flagged by the AI engine and is being reviewed by staff for verification.";
    nextActionDesc = "You will receive an automated notification as soon as staff completes the review.";
  } else if (match || report.embedding) {
    currentStep = 2;
    statusBadgeLabel = "AI Multimodal Indexed";
    statusBadgeColor = "bg-[#EEF4F0] text-[#286B65] border-[#C8E2DE]";
    currentActionTitle = match ? "Candidate Pair Identified" : "Multimodal Vector Indexed";
    currentActionDesc = match
      ? "A high-confidence candidate match has been logged in the staff review queue."
      : "Multimodal image & description features extracted into 768-dimensional vector space.";
    nextActionDesc = "Awaiting campus supervisor review before disclosing student contact details.";
  }

  const milestones = [
    { num: 1, label: "Submitted", desc: "Report created & indexed", done: currentStep >= 1, active: currentStep === 1 },
    { num: 2, label: "AI Analysis", desc: "65-25-10 scan", done: currentStep >= 2, active: currentStep === 2 },
    { num: 3, label: "Staff Review", desc: "Supervisory check", done: currentStep >= 3, active: currentStep === 3 },
    { num: 4, label: "Verified", desc: "Handover unlocked", done: currentStep >= 4, active: currentStep === 4 },
    { num: 5, label: "Recovered", desc: "Reunited with owner", done: currentStep >= 5, active: currentStep === 5 },
  ];

  return (
    <div
      className={`rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 sm:p-6 shadow-sm transition-all duration-300 ${className}`}
    >
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E8E2] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#286B65] bg-[#EEF4F0] px-2 py-0.5 rounded border border-[#C8E2DE]">
              #FNDR-{isLost ? "L" : "F"}-{report.id.toString().padStart(4, "0")}
            </span>
            <span className="text-[#D2D9D0]">•</span>
            <span className="text-xs text-[#697773] capitalize font-medium">{report.category}</span>
            <span className="text-[#D2D9D0]">•</span>
            <span className="text-xs text-[#697773] flex items-center gap-1 font-medium">
              <MapPin className="h-3 w-3 text-[#286B65]" />
              {report.location}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#263331] mt-1.5">{report.title}</h3>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold shadow-sm ${statusBadgeColor}`}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
            </span>
            {statusBadgeLabel}
          </span>
        </div>
      </div>

      {/* Interactive Tabs */}
      <div className="mt-4 flex items-center gap-1.5 border-b border-[#E4E8E2] pb-2 overflow-x-auto no-scrollbar flex-nowrap">
        <button
          onClick={() => setActiveTab("progress")}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            activeTab === "progress"
              ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 shadow-sm"
              : "text-[#697773] hover:text-[#263331] hover:bg-[#EEF4F0]"
          }`}
        >
          Lifecycle Tracker
        </button>
        <button
          onClick={() => setActiveTab("details")}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            activeTab === "details"
              ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 shadow-sm"
              : "text-[#697773] hover:text-[#263331] hover:bg-[#EEF4F0]"
          }`}
        >
          Report Specifications
        </button>
        <button
          onClick={() => setActiveTab("activity")}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            activeTab === "activity"
              ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 shadow-sm"
              : "text-[#697773] hover:text-[#263331] hover:bg-[#EEF4F0]"
          }`}
        >
          Activity Log
        </button>
      </div>

      {/* Tab 1: Visual Lifecycle Stepper */}
      {activeTab === "progress" && (
        <div className="mt-6 space-y-6 animate-fade-in-up">
          {/* Progress Timeline Stepper Bar */}
          <div className="relative pt-2 pb-3">
            <div className="absolute left-4 right-4 top-5 h-1 -translate-y-1/2 bg-[#E4E8E2] rounded-full" />
            <div
              className="absolute left-4 top-5 h-1 -translate-y-1/2 bg-[#286B65] rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${Math.max(8, ((currentStep - 1) / (milestones.length - 1)) * 92)}%` }}
            />
            <div className="relative flex justify-between">
              {milestones.map((m) => {
                const isCurrent = m.active;
                return (
                  <div key={m.num} className="flex flex-col items-center text-center">
                    <div
                      className={`relative flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold transition-all duration-300 ${
                        isCurrent
                          ? "bg-[#286B65] text-white ring-4 ring-[#286B65]/20 shadow-md scale-110"
                          : m.done
                          ? "bg-[#2B7855] text-white shadow-sm"
                          : "border border-[#E4E8E2] bg-[#F7F7F2] text-[#8C9995]"
                      }`}
                    >
                      {m.done && !isCurrent ? (
                        <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      ) : (
                        <span>{m.num}</span>
                      )}
                      {isCurrent && (
                        <span className="absolute -inset-1 rounded-full border border-[#286B65] animate-ping opacity-40" />
                      )}
                    </div>
                    <span
                      className={`mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] font-semibold transition ${
                        isCurrent
                          ? "text-[#286B65] font-bold"
                          : m.done
                          ? "text-[#263331]"
                          : "text-[#8C9995]"
                      }`}
                    >
                      {m.label}
                    </span>
                    <span className="text-[9px] text-[#697773] hidden sm:block mt-0.5">
                      {m.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Action Banner */}
          <div className="rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] p-4 sm:p-5 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#286B65] bg-[#EEF4F0] px-2 py-0.5 rounded border border-[#C8E2DE]">
                    Current Milestone
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-[#263331]">
                    {currentActionTitle}
                  </h4>
                </div>
                <p className="mt-1.5 text-xs text-[#697773] leading-relaxed">
                  {currentActionDesc}
                </p>

                <div className="mt-3.5 flex items-start gap-2.5 rounded-xl bg-[#FFFFFF] p-3 border border-[#E4E8E2]">
                  <Info className="h-4 w-4 shrink-0 text-[#286B65] mt-0.5" />
                  <p className="text-xs text-[#697773] leading-relaxed">
                    <strong className="text-[#263331]">Next Step: </strong>
                    {nextActionDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Card: If Candidate Match / Verified Claim is Ready */}
          {match && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FAD9B5] bg-[#FEF7EB] p-4 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8BC70]/30 text-[#B57E24] border border-[#E8BC70]/40">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-[#B57E24]">
                    AI Potential Match Candidate Ready
                  </h5>
                  <p className="text-[11px] text-[#697773]">
                    Similarity Score: {Math.round((match.similarity_score || 0) * 100)}% · Staff review status:{" "}
                    <span className="capitalize font-semibold text-[#B57E24]">{match.status}</span>
                  </p>
                </div>
              </div>
              {onViewMatch && (
                <button
                  onClick={onViewMatch}
                  className="rounded-xl bg-[#286B65] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1F544F] shadow-sm"
                >
                  Review Match Pairing →
                </button>
              )}
            </div>
          )}

          {/* Action Card: If Case is Resolved */}
          {status === "resolved" && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#BFE3D0] bg-[#EAF5EE] p-4 text-[#2B7855]">
              <CheckCircle2 className="h-6 w-6 text-[#2B7855] shrink-0" />
              <div>
                <h5 className="text-xs font-bold text-[#263331]">Item Successfully Recovered</h5>
                <p className="text-[11px] text-[#697773] mt-0.5">
                  Campus supervisors verified ownership and completed the safe return handover.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Report Specs */}
      {activeTab === "details" && (
        <div className="mt-4 space-y-4 text-xs animate-fade-in-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#697773]">
            <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3">
              <span className="text-[#8C9995] block text-[10px] uppercase font-bold">Campus Location</span>
              <p className="text-[#263331] font-medium mt-0.5">{report.location}</p>
            </div>
            <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3">
              <span className="text-[#8C9995] block text-[10px] uppercase font-bold">Date Lost/Found</span>
              <p className="text-[#263331] font-medium mt-0.5">
                {report.date_lost_found || report.created_at.slice(0, 10)}
              </p>
            </div>
            {report.brand && (
              <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3">
                <span className="text-[#8C9995] block text-[10px] uppercase font-bold">Brand</span>
                <p className="text-[#263331] font-medium mt-0.5">{report.brand}</p>
              </div>
            )}
            {report.color && (
              <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3">
                <span className="text-[#8C9995] block text-[10px] uppercase font-bold">Color</span>
                <p className="text-[#263331] font-medium mt-0.5">{report.color}</p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3.5">
            <span className="text-[#8C9995] block text-[10px] uppercase font-bold mb-1">
              General Description
            </span>
            <p className="text-[#263331] leading-relaxed">{report.description}</p>
          </div>

          {report.distinctive_features && (
            <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3.5">
              <span className="text-[#8C9995] block text-[10px] uppercase font-bold mb-1">
                Visible Distinguishing Marks
              </span>
              <p className="text-[#263331]">{report.distinctive_features}</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Activity Log */}
      {activeTab === "activity" && (
        <div className="mt-4 space-y-3 animate-fade-in-up">
          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E4E8E2]">
            <div className="relative">
              <span className="absolute -left-6 top-1 h-2.5 w-2.5 rounded-full bg-[#286B65]" />
              <p className="text-xs font-semibold text-[#263331]">Report Created & Vector Indexed</p>
              <p className="text-[10px] text-[#8C9995] mt-0.5">
                {new Date(report.created_at).toLocaleString()}
              </p>
              <p className="text-[11px] text-[#697773] mt-1">
                Report submitted into FINDR database with location &quot;{report.location}&quot;.
              </p>
            </div>

            {match && (
              <div className="relative">
                <span className="absolute -left-6 top-1 h-2.5 w-2.5 rounded-full bg-[#E8BC70]" />
                <p className="text-xs font-semibold text-[#263331]">
                  AI Potential Match Pairing #{match.id}
                </p>
                <p className="text-[10px] text-[#8C9995] mt-0.5">
                  {new Date(match.created_at).toLocaleString()}
                </p>
                <p className="text-[11px] text-[#697773] mt-1">
                  65-25-10 engine computed similarity of {Math.round((match.similarity_score || 0) * 100)}%.
                </p>
              </div>
            )}

            {claim && (
              <div className="relative">
                <span className="absolute -left-6 top-1 h-2.5 w-2.5 rounded-full bg-[#286B65]" />
                <p className="text-xs font-semibold text-[#263331]">
                  Ownership Claim Submitted (#{claim.id})
                </p>
                <p className="text-[10px] text-[#8C9995] mt-0.5">
                  {new Date(claim.created_at).toLocaleString()}
                </p>
                <p className="text-[11px] text-[#697773] mt-1">
                  Student provided verification proof. Status: {claim.status}.
                </p>
              </div>
            )}

            {status === "resolved" && (
              <div className="relative">
                <span className="absolute -left-6 top-1 h-2.5 w-2.5 rounded-full bg-[#2B7855]" />
                <p className="text-xs font-semibold text-[#2B7855]">Case Resolved & Reunited</p>
                <p className="text-[10px] text-[#8C9995] mt-0.5">Verified handover complete</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
