"use client";

import React, { useState, useRef } from "react";
import { useModalA11y } from "@/lib/hooks/useModalA11y";
import {
  X,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
} from "lucide-react";
import { Report, UserProfile } from "@/types/database";

interface ClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: Report | null;
  currentUser: UserProfile;
  onClaimSuccess: () => void;
}

export function ClaimModal({
  isOpen,
  onClose,
  report,
  currentUser,
  onClaimSuccess,
}: ClaimModalProps) {
  const [claimReason, setClaimReason] = useState("");
  const [identifyingDetails, setIdentifyingDetails] = useState("");
  const [additionalEvidence, setAdditionalEvidence] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  useModalA11y(isOpen && Boolean(report), onClose, dialogRef);

  if (!isOpen || !report) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!claimReason.trim() || !identifyingDetails.trim()) {
      setError("Please explain why you believe this is yours and provide identifying proof.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report_id: report.id,
          claimant_id: currentUser.id,
          claim_reason: claimReason.trim(),
          identifying_details: identifyingDetails.trim(),
          additional_evidence: additionalEvidence.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to submit claim.");
        setSubmitting(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        onClaimSuccess();
        onClose();
      }, 2000);
    } catch {
      setError("Network error submitting claim. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Submit Ownership Claim"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-fadeIn"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-lg rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 sm:p-6 md:p-8 shadow-2xl shadow-black/10 max-h-[92vh] overflow-y-auto focus:outline-none"
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 sm:right-5 sm:top-5 rounded-full p-2 text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331] transition min-h-[36px] min-w-[36px] flex items-center justify-center"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#EEF4F0] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#286B65] border border-[#C8E2DE]">
              Found Report #FNDR-F-{report.id.toString().padStart(4, "0")}
            </span>
            <span className="text-xs text-[#697773]">{report.location}</span>
          </div>
          <h3 className="mt-2 text-xl font-bold text-[#263331]">
            Submit Ownership Claim
          </h3>
          <p className="mt-1 text-xs text-[#697773] leading-relaxed">
            Claims are verified by campus supervisors. To protect student property, you must describe distinctive identifying secrets not visible in public photos.
          </p>
        </div>

        {/* Security Privacy Notice */}
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] p-3.5 text-xs text-[#697773]">
          <Lock className="h-4 w-4 shrink-0 text-[#286B65] mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[#263331]">Protected Submission: </strong>
            Your description is strictly confidential and reviewed only by authorized campus supervisors.
          </p>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#F5BDBD] bg-[#FDEEEE] p-3 text-xs text-[#B83E3E]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B83E3E]" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#BFE3D0] bg-[#EAF5EE] p-3 text-xs text-[#2B7855]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B7855]" />
            <span>Claim submitted! Campus staff will review your proof.</span>
          </div>
        )}

        {/* Claim Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">
              Why do you believe this belonging is yours? <span className="text-[#286B65]">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={claimReason}
              onChange={(e) => setClaimReason(e.target.value)}
              placeholder="e.g. I left my blue Hydro Flask on the 3rd floor CS Lab desk around 3:30 PM..."
              className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">
              Private Identifying Secrets & Proof <span className="text-[#286B65]">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={identifyingDetails}
              onChange={(e) => setIdentifyingDetails(e.target.value)}
              placeholder="Describe distinctive engravings, scratches on bottom, lock codes, sticker placements, or bag contents..."
              className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">
              Purchase Receipt / Serial / Alternate Evidence (Optional)
            </label>
            <input
              type="text"
              value={additionalEvidence}
              onChange={(e) => setAdditionalEvidence(e.target.value)}
              placeholder="e.g. Serial #, invoice number, or link to proof"
              className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3 py-2 text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none shadow-sm"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || success}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#286B65] py-2.5 text-xs font-semibold text-white shadow-md shadow-[#286B65]/20 hover:bg-[#1F544F] transition disabled:opacity-50 min-h-[44px]"
            >
              {submitting ? (
                <span>Submitting Claim to Staff...</span>
              ) : (
                <>
                  <span>Submit Ownership Claim for Review</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
