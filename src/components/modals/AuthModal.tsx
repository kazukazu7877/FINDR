"use client";

import React, { useState, useRef } from "react";
import { useModalA11y } from "@/lib/hooks/useModalA11y";
import {
  X,
  Mail,
  Lock,
  User,
  Phone,
  GraduationCap,
  Shield,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { UserProfile } from "@/types/database";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialTab?: "login" | "register";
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

export function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  initialTab = "login",
}: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [isStaffLogin, setIsStaffLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [academicYear, setAcademicYear] = useState(ACADEMIC_YEARS[0]);
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [section, setSection] = useState(SECTIONS[0]);

  const dialogRef = useRef<HTMLDivElement>(null);
  useModalA11y(isOpen, onClose, dialogRef);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (tab === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            full_name: fullName,
            phone,
            academic_year: academicYear,
            branch,
            section,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.error || "Registration failed.");
          setLoading(false);
          return;
        }

        onAuthSuccess(data.user);
        onClose();
      } else {
        // Login: Staff or Standard Student
        const endpoint = isStaffLogin ? "/api/auth/staff" : "/api/auth/login";
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.error || "Authentication failed. Check your email and password.");
          setLoading(false);
          return;
        }

        onAuthSuccess(data.user);
        onClose();
      }
    } catch {
      setError("Network connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isStaffLogin ? "Staff Supervisory Access" : tab === "register" ? "Join Campus FINDR" : "Welcome Back"}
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
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 sm:right-5 sm:top-5 rounded-full p-2 text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331] transition min-h-[36px] min-w-[36px] flex items-center justify-center"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center pt-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE] shadow-sm">
            {isStaffLogin ? <Shield className="h-6 w-6" /> : <GraduationCap className="h-6 w-6" />}
          </div>
          <h2 className="mt-3 text-lg sm:text-xl font-bold text-[#263331]">
            {isStaffLogin
              ? "Staff Supervisory Access"
              : tab === "register"
              ? "Join Campus FINDR"
              : "Welcome Back"}
          </h2>
          <p className="mt-1 text-xs text-[#697773]">
            {isStaffLogin
              ? "Log in with authorized staff or supervisor credentials."
              : tab === "register"
              ? "Complete your verified profile to report or claim belongings."
              : "Sign in to monitor your reports and receive match alerts."}
          </p>
        </div>

        {/* Tab Toggle (if not in Staff Mode) */}
        {!isStaffLogin && (
          <div className="mt-5 sm:mt-6 flex rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2.5 sm:py-2 text-xs font-semibold transition min-h-[40px] sm:min-h-[36px] flex items-center justify-center ${
                tab === "login"
                  ? "bg-[#286B65] text-white shadow-sm"
                  : "text-[#697773] hover:text-[#263331]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2.5 sm:py-2 text-xs font-semibold transition min-h-[40px] sm:min-h-[36px] flex items-center justify-center ${
                tab === "register"
                  ? "bg-[#286B65] text-white shadow-sm"
                  : "text-[#697773] hover:text-[#263331]"
              }`}
            >
              Register (Required)
            </button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#F5BDBD] bg-[#FDEEEE] p-3 text-xs text-[#B83E3E]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B83E3E]" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 sm:mt-6 space-y-4">
          {tab === "register" && !isStaffLogin && (
            <>
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-[#263331] mb-1">
                  Full Name <span className="text-[#286B65]">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Krishiv Chhabra"
                    className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                  />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-semibold text-[#263331] mb-1">
                  Mobile Number <span className="text-[#286B65]">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number for SMS alerts"
                    className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                  />
                </div>
                <p className="mt-1 text-[10px] text-[#697773]">
                  Used for verified SMS notifications upon confirmed matches.
                </p>
              </div>

              {/* Academic Year */}
              <div>
                <label className="block text-xs font-semibold text-[#263331] mb-1">
                  Academic Year <span className="text-[#286B65]">*</span>
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                  >
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y} value={y} className="bg-[#FFFFFF]">
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Branch & Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#263331] mb-1">
                    Branch <span className="text-[#286B65]">*</span>
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b} className="bg-[#FFFFFF]">
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#263331] mb-1">
                    Section <span className="text-[#286B65]">*</span>
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                  >
                    {SECTIONS.map((s) => (
                      <option key={s} value={s} className="bg-[#FFFFFF]">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">
              Email Address <span className="text-[#286B65]">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isStaffLogin ? "staff@university.edu" : "student@university.edu"}
                className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-[#263331] mb-1">
              Password <span className="text-[#286B65]">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] pl-9 pr-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#286B65] py-3 sm:py-2.5 text-sm sm:text-xs font-semibold text-white shadow-md shadow-[#286B65]/20 hover:bg-[#1F544F] transition disabled:opacity-50 min-h-[46px] sm:min-h-[40px]"
          >
            {loading ? (
              <span>Verifying credentials...</span>
            ) : (
              <>
                <span>
                  {isStaffLogin
                    ? "Authorize Staff Access"
                    : tab === "register"
                    ? "Create Account & Continue"
                    : "Sign In"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Toggle for Staff Access */}
        <div className="mt-6 border-t border-[#E4E8E2] pt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsStaffLogin(!isStaffLogin);
              setError(null);
            }}
            className="text-xs sm:text-[11px] text-[#697773] hover:text-[#286B65] transition py-1 inline-block min-h-[36px]"
          >
            {isStaffLogin ? "← Switch back to Student Login" : "Campus Staff or Supervisor? Log in here →"}
          </button>
        </div>
      </div>
    </div>
  );
}
