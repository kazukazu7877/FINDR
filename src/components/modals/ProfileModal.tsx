"use client";

import React, { useState, useRef } from "react";
import { useModalA11y } from "@/lib/hooks/useModalA11y";
import { X, User, Phone, GraduationCap, CheckCircle2, AlertCircle } from "lucide-react";
import { UserProfile } from "@/types/database";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onProfileUpdated: (user: UserProfile) => void;
}

const ACADEMIC_YEARS = [
  "1st Year (Freshman)",
  "2nd Year (Sophomore)",
  "3rd Year (Junior)",
  "4th Year (Senior)",
  "Postgraduate / Masters",
  "Faculty / Campus Staff",
];

const BRANCHES = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Electrical & Electronics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Business Administration",
  "Other Sciences / Arts",
];

const SECTIONS = ["Section A", "Section B", "Section C", "Section D", "Section E", "N/A"];

export function ProfileModal({
  isOpen,
  onClose,
  currentUser,
  onProfileUpdated,
}: ProfileModalProps) {
  const [fullName, setFullName] = useState(currentUser.full_name || currentUser.name || "");
  const [phone, setPhone] = useState(currentUser.phone || "");
  const [academicYear, setAcademicYear] = useState(currentUser.academic_year || ACADEMIC_YEARS[0]);
  const [branch, setBranch] = useState(currentUser.branch || BRANCHES[0]);
  const [section, setSection] = useState(currentUser.section || SECTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  useModalA11y(isOpen, onClose, dialogRef);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          full_name: fullName.trim(),
          phone: phone.trim(),
          academic_year: academicYear,
          branch,
          section,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to update profile.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      onProfileUpdated(data.profile);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch {
      setError("Network error updating profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Academic Student Profile"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-fadeIn"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-md rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 sm:p-6 md:p-8 shadow-2xl shadow-black/10 max-h-[92vh] overflow-y-auto focus:outline-none"
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 sm:right-5 sm:top-5 rounded-full p-2 text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331] transition min-h-[36px] min-w-[36px] flex items-center justify-center"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center pt-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE] shadow-sm">
            <User className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-lg sm:text-xl font-bold text-[#263331]">
            Academic Student Profile
          </h2>
          <p className="mt-1 text-xs text-[#697773]">
            Keep your campus details current for accurate location matching and notifications.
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
            <span>Academic profile updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">
              Full Legal / Student Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2 text-sm text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[40px] shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">
              Mobile Contact Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit phone number"
                className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2 text-sm text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[40px] shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">Academic Year</label>
            <div className="relative">
              <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2 text-sm text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[40px] shadow-sm"
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y} className="bg-[#FFFFFF]">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#263331] mb-1">Department / Branch</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[40px] shadow-sm"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b} className="bg-[#FFFFFF]">
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263331] mb-1">Section</label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[40px] shadow-sm"
              >
                {SECTIONS.map((s) => (
                  <option key={s} value={s} className="bg-[#FFFFFF]">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#286B65] py-2.5 text-sm font-semibold text-white shadow-md shadow-[#286B65]/20 hover:bg-[#1F544F] transition disabled:opacity-50 min-h-[44px]"
          >
            {loading ? "Saving Changes..." : "Save Academic Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
