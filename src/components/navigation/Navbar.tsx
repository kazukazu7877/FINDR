"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  User,
  Shield,
  LogOut,
  ChevronDown,
  Layers,
  Sparkles,
  Search,
  CheckCircle2,
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  FileText,
  UserCheck,
} from "lucide-react";
import { UserProfile, Notification } from "@/types/database";

interface NavbarProps {
  currentUser: UserProfile | null;
  mode: "user" | "staff";
  notifications: Notification[];
  onOpenAuth: (initialTab?: "login" | "register") => void;
  onOpenProfile: () => void;
  onSwitchMode: (newMode: "user" | "staff") => void;
  onSignOut: () => void;
  onNavigateTab: (tab: string) => void;
  activeTab: string;
  pendingMatchesCount?: number;
  pendingClaimsCount?: number;
}

export function Navbar({
  currentUser,
  mode,
  notifications,
  onOpenAuth,
  onOpenProfile,
  onSwitchMode,
  onSignOut,
  onNavigateTab,
  activeTab,
  pendingMatchesCount = 0,
  pendingClaimsCount = 0,
}: NavbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const isStaffOrSupervisor = currentUser?.role === "staff" || currentUser?.role === "supervisor";
  const displayName = currentUser?.full_name || currentUser?.name || currentUser?.email?.split("@")[0] || "User";
  const displayInitial = (displayName.charAt(0) || "U").toUpperCase();

  // IntersectionObserver to highlight navigation link based on visible section
  useEffect(() => {
    const sectionIds = ["home", "how-it-works", "why-findr", "faqs"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length > 0) {
          const mostVisible = visibleEntries.reduce((prev, curr) =>
            curr.intersectionRatio > prev.intersectionRatio ? curr : prev
          );
          setActiveSection(mostVisible.target.id);
        }
      },
      {
        root: null,
        rootMargin: "-15% 0px -40% 0px",
        threshold: [0.1, 0.3, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));

    // Handle existing URL hash on load/refresh via animation frame to avoid synchronous setState in effect
    let rafId: number | null = null;
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      if (sectionIds.includes(hash)) {
        rafId = requestAnimationFrame(() => setActiveSection(hash));
      }
    }

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [activeTab]);

  useEffect(() => {
    if (!notifOpen && !profileOpen && !mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [notifOpen, profileOpen, mobileMenuOpen]);

  const handleSmoothNav = (sectionId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    setMobileMenuOpen(false);

    if (activeTab !== "home" && onNavigateTab) {
      onNavigateTab("home");
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          window.history.pushState(null, "", `#${sectionId}`);
        }
      }, 60);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        window.history.pushState(null, "", `#${sectionId}`);
      }
    }
    setActiveSection(sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-[#E4E8E2] bg-[#F7F7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <div className="flex items-center gap-2 sm:gap-6 min-w-0">
          <button
            onClick={(e) => handleSmoothNav("home", e)}
            className="flex items-center gap-2 sm:gap-2.5 text-left transition hover:opacity-90 focus:outline-none min-w-0"
          >
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#286B65] shadow-md shadow-[#286B65]/20">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-[#FDF7EC]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-xl font-bold tracking-tight text-[#263331]">FINDR</span>
                <span className="rounded bg-[#EEF4F0] px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-[#286B65] border border-[#91ADA0]/30">
                  CAMPUS
                </span>
              </div>
              <p className="hidden sm:block text-[10px] text-[#697773]">AI Lost & Found Intelligence</p>
            </div>
          </button>

          {/* Mode Indicator Pill (When logged in) */}
          {currentUser && (
            <div className="hidden md:flex items-center gap-2 rounded-full border border-[#E4E8E2] bg-[#EEF4F0] px-3 py-1 text-xs">
              <span className={`h-2 w-2 rounded-full ${mode === "staff" ? "bg-[#B57E24] animate-pulse" : "bg-[#2B7855]"}`} />
              <span className="font-medium text-[#263331]">
                {mode === "staff" ? "Staff Supervisory Mode" : "Student User Mode"}
              </span>
            </div>
          )}
        </div>

        {/* Center Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {currentUser && activeTab !== "home" ? (
            mode === "user" ? (
              <>
                <button
                  onClick={() => onNavigateTab("dashboard")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    activeTab === "dashboard"
                      ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                      : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331]"
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => onNavigateTab("browse")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    activeTab === "browse"
                      ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                      : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331]"
                  }`}
                >
                  Browse Reports
                </button>
                <button
                  onClick={() => onNavigateTab("my-reports")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    activeTab === "my-reports"
                      ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                      : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331]"
                  }`}
                >
                  My Reports & Tracker
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigateTab("staff-dashboard")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    activeTab === "staff-dashboard"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold shadow-sm"
                      : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331]"
                  }`}
                >
                  Staff Overview
                </button>
                <button
                  onClick={() => onNavigateTab("staff-matches")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition flex items-center gap-1.5 ${
                    activeTab === "staff-matches"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold shadow-sm"
                      : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331]"
                  }`}
                >
                  <span>AI Match Review</span>
                  {pendingMatchesCount > 0 && (
                    <span className="rounded-full bg-[#E8BC70]/30 px-1.5 py-0.2 text-[10px] font-bold text-[#B57E24] border border-[#E8BC70]/40">
                      {pendingMatchesCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => onNavigateTab("staff-claims")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition flex items-center gap-1.5 ${
                    activeTab === "staff-claims"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold shadow-sm"
                      : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331]"
                  }`}
                >
                  <span>Ownership Claims</span>
                  {pendingClaimsCount > 0 && (
                    <span className="rounded-full bg-[#E8BC70]/30 px-1.5 py-0.2 text-[10px] font-bold text-[#B57E24] border border-[#E8BC70]/40">
                      {pendingClaimsCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => onNavigateTab("staff-manual")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    activeTab === "staff-manual"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold shadow-sm"
                      : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331]"
                  }`}
                >
                  Manual Matching
                </button>
              </>
            )
          ) : (
            <>
              <a
                href="#home"
                onClick={(e) => handleSmoothNav("home", e)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  activeSection === "home"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold shadow-sm"
                    : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331] font-medium"
                }`}
              >
                Home
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => handleSmoothNav("how-it-works", e)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  activeSection === "how-it-works"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold shadow-sm"
                    : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331] font-medium"
                }`}
              >
                How It Works
              </a>
              <a
                href="#why-findr"
                onClick={(e) => handleSmoothNav("why-findr", e)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  activeSection === "why-findr"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold shadow-sm"
                    : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331] font-medium"
                }`}
              >
                Why FINDR
              </a>
              <a
                href="#faqs"
                onClick={(e) => handleSmoothNav("faqs", e)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  activeSection === "faqs"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold shadow-sm"
                    : "text-[#697773] hover:bg-[#EEF4F0] hover:text-[#263331] font-medium"
                }`}
              >
                FAQs
              </a>
              {currentUser && (
                <button
                  onClick={() => onNavigateTab(mode === "staff" ? "staff-dashboard" : "dashboard")}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#286B65] hover:bg-[#EEF4F0] transition flex items-center gap-1 ml-1"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>Workspace</span>
                </button>
              )}
            </>
          )}
        </nav>

        {/* Right Section / Profile Taskbar */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3">
              {/* Notification Center Popover */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    setProfileOpen(false);
                  }}
                  aria-expanded={notifOpen}
                  aria-haspopup="true"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] text-[#697773] transition hover:border-[#286B65]/50 hover:text-[#263331] focus:outline-none shadow-sm"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#286B65] text-[10px] font-bold text-white shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Drawer */}
                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40 bg-black/20 md:bg-transparent"
                      onClick={() => setNotifOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-96 max-w-sm rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 shadow-xl z-50 animate-fade-in-up">
                      <div className="flex items-center justify-between border-b border-[#E4E8E2] pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <Bell className="h-4 w-4 text-[#286B65]" />
                          <h4 className="text-sm font-semibold text-[#263331]">Notifications</h4>
                        </div>
                        <span className="text-xs text-[#697773]">{notifications.length} total</span>
                      </div>

                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-[#697773] text-xs">
                          <CheckCircle2 className="mx-auto h-8 w-8 text-[#91ADA0] mb-2" />
                          No notifications right now.
                        </div>
                      ) : (
                        <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                          {notifications.map((n) => (
                            <div
                              key={n.id}
                              className={`rounded-xl border p-3 text-left transition ${
                                n.is_read
                                  ? "border-[#E4E8E2] bg-[#F7F7F2] text-[#697773]"
                                  : "border-[#C8E2DE] bg-[#EAF3F2] text-[#263331]"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-semibold text-[#286B65]">{n.title}</span>
                                <span className="text-[10px] text-[#8C9995] whitespace-nowrap">
                                  {new Date(n.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#263331] leading-relaxed">{n.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Profile Taskbar Dropdown (TOP RIGHT) */}
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileOpen(!profileOpen);
                    setNotifOpen(false);
                  }}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2.5 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-1.5 pl-3 transition hover:border-[#286B65]/50 focus:outline-none shadow-sm"
                >
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-semibold text-[#263331] leading-none">{displayName}</p>
                    <p className="text-[10px] text-[#286B65] mt-1 capitalize leading-none font-medium">
                      {currentUser.role} · {currentUser.academic_year || "Student"}
                    </p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#286B65] font-bold text-white text-xs shadow-sm">
                    {displayInitial}
                  </div>
                  <ChevronDown className="h-4 w-4 text-[#697773]" />
                </button>

                {/* Dropdown Menu */}
                {profileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40 bg-black/20 md:bg-transparent"
                      onClick={() => setProfileOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-64 max-w-xs rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-2 shadow-xl z-50 animate-fade-in-up">
                      <div className="px-3 py-2 border-b border-[#E4E8E2] mb-1">
                        <p className="text-sm font-semibold text-[#263331]">{displayName}</p>
                        <p className="text-xs text-[#697773] truncate">{currentUser.email}</p>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#286B65]">
                          <span className="rounded bg-[#EEF4F0] px-1.5 py-0.2 border border-[#91ADA0]/30 font-medium capitalize">
                            {currentUser.role}
                          </span>
                          <span className="text-[#697773]">{currentUser.branch || "Campus"}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          onOpenProfile();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[#263331] transition hover:bg-[#EEF4F0] hover:text-[#286B65] min-h-[42px]"
                      >
                        <User className="h-4 w-4 text-[#286B65]" />
                        My Academic Profile
                      </button>

                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          onNavigateTab(mode === "user" ? "my-reports" : "staff-dashboard");
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[#263331] transition hover:bg-[#EEF4F0] hover:text-[#286B65] min-h-[42px]"
                      >
                        <Layers className="h-4 w-4 text-[#286B65]" />
                        {mode === "user" ? "My Reports & Claims" : "Staff Supervision"}
                      </button>

                      {/* Mode Switch (Only for authorized staff) */}
                      {isStaffOrSupervisor && (
                        <button
                          onClick={() => {
                            setProfileOpen(false);
                            onSwitchMode(mode === "user" ? "staff" : "user");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[#B57E24] transition hover:bg-[#FEF7EB] min-h-[42px]"
                        >
                          <Shield className="h-4 w-4 text-[#B57E24]" />
                          Switch to {mode === "user" ? "Staff Mode" : "User Mode"}
                        </button>
                      )}

                      {/* Notification Test Centre (Restricted to authorized staff) */}
                      {isStaffOrSupervisor && (
                        <a
                          href="/notifications-test"
                          onClick={() => setProfileOpen(false)}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[#286B65] transition hover:bg-[#EEF4F0] min-h-[42px]"
                        >
                          <Bell className="h-4 w-4 text-[#286B65]" />
                          Notification Test Centre
                        </a>
                      )}

                      <div className="my-1 border-t border-[#E4E8E2]" />

                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          onSignOut();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[#B83E3E] transition hover:bg-[#FDEEEE] min-h-[42px]"
                      >
                        <LogOut className="h-4 w-4 text-[#B83E3E]" />
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth("login")}
                className="hidden sm:inline-flex rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#263331] transition hover:border-[#91ADA0] hover:bg-[#EEF4F0] min-h-[40px] items-center shadow-sm"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth("register")}
                className="rounded-xl bg-[#286B65] px-3.5 sm:px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#286B65]/20 transition hover:bg-[#1F544F] min-h-[40px] flex items-center"
              >
                Get Started
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle Button (Visible on screens < lg) */}
          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              setProfileOpen(false);
              setNotifOpen(false);
            }}
            className="flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] text-[#263331] transition hover:border-[#286B65]/50 focus:outline-none shadow-sm"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E4E8E2] bg-[#F7F7F2]/98 backdrop-blur-xl px-4 py-3.5 space-y-1.5 animate-fade-in-up shadow-xl">
          {currentUser && activeTab !== "home" ? (
            mode === "user" ? (
              <>
                <button
                  onClick={() => {
                    onNavigateTab("dashboard");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] flex items-center transition ${
                    activeTab === "dashboard"
                      ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                      : "text-[#263331] hover:bg-[#EEF4F0]"
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => {
                    onNavigateTab("browse");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] flex items-center transition ${
                    activeTab === "browse"
                      ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                      : "text-[#263331] hover:bg-[#EEF4F0]"
                  }`}
                >
                  Browse Reports
                </button>
                <button
                  onClick={() => {
                    onNavigateTab("my-reports");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] flex items-center transition ${
                    activeTab === "my-reports"
                      ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                      : "text-[#263331] hover:bg-[#EEF4F0]"
                  }`}
                >
                  My Reports & Tracker
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    onNavigateTab("staff-dashboard");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] flex items-center justify-between transition ${
                    activeTab === "staff-dashboard"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold"
                      : "text-[#263331] hover:bg-[#EEF4F0]"
                  }`}
                >
                  <span>Staff Overview</span>
                </button>
                <button
                  onClick={() => {
                    onNavigateTab("staff-matches");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] flex items-center justify-between transition ${
                    activeTab === "staff-matches"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold"
                      : "text-[#263331] hover:bg-[#EEF4F0]"
                  }`}
                >
                  <span>AI Match Review</span>
                  {pendingMatchesCount > 0 && (
                    <span className="rounded-full bg-[#E8BC70]/30 px-2 py-0.5 text-[11px] font-bold text-[#B57E24] border border-[#E8BC70]/40">
                      {pendingMatchesCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => {
                    onNavigateTab("staff-claims");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] flex items-center justify-between transition ${
                    activeTab === "staff-claims"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold"
                      : "text-[#263331] hover:bg-[#EEF4F0]"
                  }`}
                >
                  <span>Ownership Claims</span>
                  {pendingClaimsCount > 0 && (
                    <span className="rounded-full bg-[#E8BC70]/30 px-2 py-0.5 text-[11px] font-bold text-[#B57E24] border border-[#E8BC70]/40">
                      {pendingClaimsCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => {
                    onNavigateTab("staff-manual");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] flex items-center justify-between transition ${
                    activeTab === "staff-manual"
                      ? "bg-[#FEF7EB] text-[#B57E24] border border-[#E8BC70]/40 font-semibold"
                      : "text-[#263331] hover:bg-[#EEF4F0]"
                  }`}
                >
                  <span>Manual Matching</span>
                </button>
              </>
            )
          ) : (
            <>
              <a
                href="#home"
                onClick={(e) => handleSmoothNav("home", e)}
                className={`block w-full text-left rounded-xl px-4 py-3 text-sm min-h-[44px] flex items-center transition ${
                  activeSection === "home"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                    : "text-[#263331] hover:bg-[#EEF4F0] font-medium"
                }`}
              >
                Home
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => handleSmoothNav("how-it-works", e)}
                className={`block w-full text-left rounded-xl px-4 py-3 text-sm min-h-[44px] flex items-center transition ${
                  activeSection === "how-it-works"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                    : "text-[#263331] hover:bg-[#EEF4F0] font-medium"
                }`}
              >
                How It Works
              </a>
              <a
                href="#why-findr"
                onClick={(e) => handleSmoothNav("why-findr", e)}
                className={`block w-full text-left rounded-xl px-4 py-3 text-sm min-h-[44px] flex items-center transition ${
                  activeSection === "why-findr"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                    : "text-[#263331] hover:bg-[#EEF4F0] font-medium"
                }`}
              >
                Why FINDR
              </a>
              <a
                href="#faqs"
                onClick={(e) => handleSmoothNav("faqs", e)}
                className={`block w-full text-left rounded-xl px-4 py-3 text-sm min-h-[44px] flex items-center transition ${
                  activeSection === "faqs"
                    ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                    : "text-[#263331] hover:bg-[#EEF4F0] font-medium"
                }`}
              >
                FAQs
              </a>

              {/* Mobile Auth Actions when logged out */}
              {!currentUser && (
                <div className="pt-2 border-t border-[#E4E8E2] space-y-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth("login");
                    }}
                    className="w-full text-center rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-4 py-3 text-sm font-semibold text-[#263331] transition hover:bg-[#EEF4F0] hover:border-[#91ADA0] min-h-[44px] flex items-center justify-center shadow-sm"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth("register");
                    }}
                    className="w-full text-center rounded-xl bg-[#286B65] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-[#286B65]/20 transition hover:bg-[#1F544F] min-h-[44px] flex items-center justify-center"
                  >
                    Get Started
                  </button>
                </div>
              )}

              {currentUser && (
                <button
                  onClick={() => {
                    onNavigateTab(mode === "staff" ? "staff-dashboard" : "dashboard");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] text-[#286B65] hover:bg-[#EEF4F0] transition flex items-center justify-between"
                >
                  <span>Go to Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </>
          )}
        </div>
      )}
    </header>

    {/* Mobile Bottom Navigation Bar (Screens < md, Logged In) */}
    {currentUser && (
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E4E8E2] bg-[#FFFFFF]/98 backdrop-blur-xl px-2 py-1 shadow-[0_-4px_20px_rgba(38,51,49,0.06)]"
      >
        <div className="grid grid-cols-4 w-full max-w-md mx-auto">
          {mode === "user" ? (
            <>
              <button
                onClick={() => {
                  onNavigateTab("dashboard");
                  setNotifOpen(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  activeTab === "dashboard" && !notifOpen
                    ? "text-[#286B65] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <LayoutDashboard className="h-5 w-5" />
                <span className="text-[10px] mt-1 leading-none">Dashboard</span>
              </button>

              <button
                onClick={() => {
                  onNavigateTab("browse");
                  setNotifOpen(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  activeTab === "browse" && !notifOpen
                    ? "text-[#286B65] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <Search className="h-5 w-5" />
                <span className="text-[10px] mt-1 leading-none">Browse</span>
              </button>

              <button
                onClick={() => {
                  onNavigateTab("my-reports");
                  setNotifOpen(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  activeTab === "my-reports" && !notifOpen
                    ? "text-[#286B65] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <FileText className="h-5 w-5" />
                <span className="text-[10px] mt-1 leading-none">My Reports</span>
              </button>

              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  notifOpen
                    ? "text-[#286B65] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <div className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#286B65] text-[9px] font-bold text-white shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-1 leading-none">Alerts</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  onNavigateTab("staff-dashboard");
                  setNotifOpen(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  activeTab === "staff-dashboard"
                    ? "text-[#B57E24] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <Shield className="h-5 w-5" />
                <span className="text-[10px] mt-1 leading-none">Overview</span>
              </button>

              <button
                onClick={() => {
                  onNavigateTab("staff-matches");
                  setNotifOpen(false);
                }}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  activeTab === "staff-matches"
                    ? "text-[#B57E24] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <div className="relative">
                  <Sparkles className="h-5 w-5" />
                  {pendingMatchesCount > 0 && (
                    <span className="absolute -top-1 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#E8BC70] text-[9px] font-bold text-[#263331] shadow-sm">
                      {pendingMatchesCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-1 leading-none">Matches</span>
              </button>

              <button
                onClick={() => {
                  onNavigateTab("staff-claims");
                  setNotifOpen(false);
                }}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  activeTab === "staff-claims"
                    ? "text-[#B57E24] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <div className="relative">
                  <UserCheck className="h-5 w-5" />
                  {pendingClaimsCount > 0 && (
                    <span className="absolute -top-1 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#E8BC70] text-[9px] font-bold text-[#263331] shadow-sm">
                      {pendingClaimsCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-1 leading-none">Claims</span>
              </button>

              <button
                onClick={() => {
                  onNavigateTab("staff-manual");
                  setNotifOpen(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition min-h-[48px] ${
                  activeTab === "staff-manual"
                    ? "text-[#B57E24] font-bold"
                    : "text-[#697773] hover:text-[#263331]"
                }`}
              >
                <Layers className="h-5 w-5" />
                <span className="text-[10px] mt-1 leading-none">Manual</span>
              </button>
            </>
          )}
        </div>
      </nav>
    )}
  </>
  );
}
