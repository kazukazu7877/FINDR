"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import {
  Sparkles,
  Search,
  PlusCircle,
  FileText,
  CheckCircle2,
  AlertCircle,
  Shield,
  ArrowRight,
  Lock,
  MapPin,
  Calendar,
  Tag,
  Briefcase,
  UserCheck,
} from "lucide-react";

import { Navbar } from "@/components/navigation/Navbar";
import { LandingHero } from "@/components/home/LandingHero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { WhyFindrSection } from "@/components/home/WhyFindrSection";
import { FaqSection } from "@/components/home/FaqSection";
import { ReportStatusTracker } from "@/components/status/ReportStatusTracker";
import { AuthModal } from "@/components/modals/AuthModal";
import { ClaimModal } from "@/components/modals/ClaimModal";
import { ProfileModal } from "@/components/modals/ProfileModal";
import { Report, Match, Claim, Notification, UserProfile } from "@/types/database";
import { formatImageUrl } from "@/lib/utils/image";

const CATEGORIES = [
  "All",
  "Electronics",
  "Bags & Wallets",
  "Clothing",
  "Books & Stationery",
  "Keys",
  "Accessories",
  "Other",
];

const CAMPUS_LOCATIONS = [
  "All Campus",
  "Central Library",
  "Computer Science Block",
  "Engineering Labs",
  "Student Center / Cafeteria",
  "Main Auditorium",
  "Sports Complex / Gym",
  "Hostel / Dormitories",
  "Academic Quadrangle",
  "Campus Bus Stop",
];

export default function FindrApp() {
  // Session & Navigation State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [mode, setMode] = useState<"user" | "staff">("user");
  const [activeTab, setActiveTab] = useState<string>("home");

  // Modals State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<"login" | "register">("login");
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedReportForClaim, setSelectedReportForClaim] = useState<Report | null>(null);

  // Data State
  const [reports, setReports] = useState<Report[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Form State (Reporting Lost / Found)
  const [formType, setFormType] = useState<"lost" | "found">("lost");
  const [submitting, setSubmitting] = useState(false);
  const [formSuccessReceipt, setFormSuccessReceipt] = useState<Report | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [color, setColor] = useState("");
  const [distinctiveFeatures, setDistinctiveFeatures] = useState("");
  const [distinctiveSecret, setDistinctiveSecret] = useState("");
  const [dateLostFound, setDateLostFound] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  // Browse Reports Filters
  const [browseTypeFilter, setBrowseTypeFilter] = useState<"all" | "lost" | "found">("all");
  const [browseCategoryFilter, setBrowseCategoryFilter] = useState("All");
  const [browseLocationFilter, setBrowseLocationFilter] = useState("All Campus");
  const [searchQuery, setSearchQuery] = useState("");

  // Staff Manual Matching State
  const [manualLostId, setManualLostId] = useState<number | null>(null);
  const [manualFoundId, setManualFoundId] = useState<number | null>(null);
  const [manualReason, setManualReason] = useState("");
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [manualSuccess, setManualSuccess] = useState<string | null>(null);

  // Load verified user session from HTTP-only cookie on mount
  useEffect(() => {
    let cancelled = false;
    const initSession = async () => {
      try {
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const tabParam = params.get("tab");
          const modeParam = params.get("mode") as "user" | "staff" | null;
          const previewUser = params.get("previewUser");

          // Preview mode strictly restricted to local development only; never grants backend permissions
          if (process.env.NODE_ENV === "development") {
            if (previewUser === "staff") {
              const mockStaff: UserProfile = {
                id: 1,
                email: "krishivchhabra27@gmail.com",
                full_name: "Krishiv Chhabra",
                role: "staff",
                phone: "9876543210",
                academic_year: "Faculty / Campus Staff",
                branch: "Computer Science & Engineering",
                section: "N/A",
                created_at: new Date().toISOString(),
              };
              if (!cancelled) {
                setCurrentUser(mockStaff);
                setMode("staff");
                setActiveTab(tabParam || "staff-dashboard");
              }
              return;
            } else if (previewUser === "student") {
              const mockStudent: UserProfile = {
                id: 2,
                email: "student@university.edu",
                full_name: "Aarav Sharma",
                role: "student",
                phone: "9876543211",
                academic_year: "3rd Year (Junior)",
                branch: "Computer Science & Engineering",
                section: "Section A",
                created_at: new Date().toISOString(),
              };
              if (!cancelled) {
                setCurrentUser(mockStudent);
                setMode("user");
                setActiveTab(tabParam || "dashboard");
              }
              return;
            }
          }

          if (modeParam) setMode(modeParam);
          if (tabParam) setActiveTab(tabParam);
        }

        // Remove any legacy unverified localStorage user object
        if (typeof window !== "undefined") {
          localStorage.removeItem("findr_user");
        }

        const res = await fetch("/api/auth/session");
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const verifiedUser = data.user as UserProfile | null;
        if (verifiedUser && !cancelled) {
          setCurrentUser(verifiedUser);
          if (verifiedUser.role === "staff" || verifiedUser.role === "supervisor") {
            setMode("staff");
            setActiveTab("staff-dashboard");
          } else {
            setMode("user");
            setActiveTab("dashboard");
          }
        }
      } catch {
        // Ignore session check failure; remain unauthenticated
      }
    };
    void initSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch Reports, Matches, Claims, and Notifications (only fetch protected endpoints when authenticated)
  const fetchData = useCallback(async () => {
    try {
      const repRes = await fetch("/api/reports?public=true");
      if (repRes.ok) {
        const repData = await repRes.json();
        if (repData.reports) setReports(repData.reports);
      }

      if (currentUser) {
        const [matchRes, notifRes, claimRes] = await Promise.all([
          fetch("/api/matches"),
          fetch("/api/notifications"),
          fetch("/api/claims"),
        ]);

        if (matchRes.ok) {
          const matchData = await matchRes.json();
          if (matchData.matches) setMatches(matchData.matches);
        }
        if (notifRes.ok) {
          const notifData = await notifRes.json();
          if (notifData.notifications) setNotifications(notifData.notifications);
        }
        if (claimRes.ok) {
          const claimData = await claimRes.json();
          if (claimData.claims) setClaims(claimData.claims);
        }
      }
    } catch (err) {
      console.error("Fetch data error:", err);
    }
  }, [currentUser]);

  useEffect(() => {
    let active = true;
    const syncInitialData = async () => {
      try {
        const repRes = await fetch("/api/reports?public=true");
        if (repRes.ok && active) {
          const repData = await repRes.json();
          if (repData.reports) setReports(repData.reports);
        }

        if (currentUser && active) {
          const [matchRes, notifRes, claimRes] = await Promise.all([
            fetch("/api/matches"),
            fetch("/api/notifications"),
            fetch("/api/claims"),
          ]);
          if (!active) return;

          if (matchRes.ok) {
            const matchData = await matchRes.json();
            if (matchData.matches) setMatches(matchData.matches);
          }
          if (notifRes.ok) {
            const notifData = await notifRes.json();
            if (notifData.notifications) setNotifications(notifData.notifications);
          }
          if (claimRes.ok) {
            const claimData = await claimRes.json();
            if (claimData.claims) setClaims(claimData.claims);
          }
        }
      } catch (err) {
        console.error("Fetch data error:", err);
      }
    };
    void syncInitialData();
    return () => {
      active = false;
    };
  }, [currentUser]);

  // Auth Handlers
  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    if (user.role === "staff" || user.role === "supervisor") {
      setMode("staff");
      setActiveTab("staff-dashboard");
    } else {
      setMode("user");
      setActiveTab("dashboard");
    }
    fetchData();
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setCurrentUser(null);
    setMatches([]);
    setClaims([]);
    setNotifications([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem("findr_user");
    }
    setMode("user");
    setActiveTab("home");
  };

  const handleSwitchMode = (newMode: "user" | "staff") => {
    setMode(newMode);
    setActiveTab(newMode === "staff" ? "staff-dashboard" : "dashboard");
  };

  // Image Upload Handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setFilePreview(url);
    } else {
      setFilePreview(null);
    }
  };

  const resetReportForm = () => {
    setTitle("");
    setDescription("");
    setLocation("");
    setBrand("");
    setColor("");
    setDistinctiveFeatures("");
    setDistinctiveSecret("");
    setDateLostFound("");
    setSelectedFile(null);
    setFilePreview(null);
    setFormError(null);
    setFormSuccessReceipt(null);
  };

  // Report Submission Handler
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthInitialTab("login");
      setAuthModalOpen(true);
      return;
    }

    setSubmitting(true);
    setFormError(null);

    if (!title.trim() || !description.trim() || !location.trim()) {
      setFormError("Item title, description, and location are required.");
      setSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("type", formType);
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("category", category);
      formData.append("location", location);
      formData.append("user_id", String(currentUser.id));
      if (brand.trim()) formData.append("brand", brand.trim());
      if (color.trim()) formData.append("color", color.trim());
      if (distinctiveFeatures.trim()) formData.append("distinctive_features", distinctiveFeatures.trim());
      if (distinctiveSecret.trim()) formData.append("distinctive_secret", distinctiveSecret.trim());
      if (dateLostFound.trim()) formData.append("date_lost_found", dateLostFound.trim());
      if (selectedFile) formData.append("image", selectedFile);

      const res = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error || "Failed to submit report.");
        setSubmitting(false);
        return;
      }

      setFormSuccessReceipt(data.report);
      fetchData();
    } catch {
      setFormError("Network error submitting report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Staff Match Review Action
  const handleMatchAction = async (
    matchId: number,
    action: "approve_candidate" | "confirm" | "dismiss",
    notes?: string
  ) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          action,
          reviewerName: `${currentUser.full_name || currentUser.name || "Staff"} (${currentUser.role})`,
          notes: notes || "Reviewed via Staff Workspace",
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (err) {
      console.error("Match action error:", err);
    }
  };

  // Staff Claim Review Action
  const handleClaimAction = async (
    claimId: number,
    action: "approved" | "rejected" | "more_info_needed",
    staffNotes?: string
  ) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/claims", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claimId,
          action,
          reviewerName: `${currentUser.full_name || currentUser.name || "Staff"} (${currentUser.role})`,
          staffNotes: staffNotes || `Marked ${action} by supervisor`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (err) {
      console.error("Claim action error:", err);
    }
  };

  // Staff Manual Match Creation
  const handleCreateManualMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLostId || !manualFoundId || !currentUser) return;
    setManualSubmitting(true);
    setManualSuccess(null);

    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manual",
          lostReportId: manualLostId,
          foundReportId: manualFoundId,
          reviewerName: `${currentUser.full_name || currentUser.name || "Staff"} (${currentUser.role})`,
          notes: manualReason.trim() || "Manual staff pairing",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setManualSuccess(`Successfully created manual match pairing #${data.match.id}`);
        setManualLostId(null);
        setManualFoundId(null);
        setManualReason("");
        fetchData();
      }
    } catch (err) {
      console.error("Manual match error:", err);
    } finally {
      setManualSubmitting(false);
    }
  };

  // Filtered Reports for Browse Page
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (browseTypeFilter !== "all" && r.type !== browseTypeFilter) return false;
      if (browseCategoryFilter !== "All" && r.category !== browseCategoryFilter) return false;
      if (
        browseLocationFilter !== "All Campus" &&
        !r.location?.toLowerCase().includes(browseLocationFilter.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = r.title.toLowerCase().includes(q);
        const matchesDesc = r.description.toLowerCase().includes(q);
        const matchesBrand = r.brand?.toLowerCase().includes(q);
        const matchesLoc = r.location?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesBrand && !matchesLoc) return false;
      }
      return true;
    });
  }, [reports, browseTypeFilter, browseCategoryFilter, browseLocationFilter, searchQuery]);

  // Derived user reports
  const myReports = useMemo(() => {
    if (!currentUser) return [];
    return reports.filter((r) => r.user_id === currentUser.id);
  }, [reports, currentUser]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F7F7F2] text-[#263331] selection:bg-[#286B65] selection:text-white overflow-x-hidden">
      {/* ── Ambient Background Lighting (Layered Soft Depth) ── */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden max-w-full">
        <div className="absolute -top-40 left-1/4 h-[320px] w-[320px] sm:h-[550px] sm:w-[550px] rounded-full bg-[#286B65]/5 blur-[100px] sm:blur-[150px] animate-pulse-slow" />
        <div className="absolute top-1/3 right-0 sm:-right-40 h-[320px] w-[320px] sm:h-[600px] sm:w-[600px] rounded-full bg-[#91ADA0]/10 blur-[110px] sm:blur-[170px]" />
        <div className="absolute -bottom-40 left-10 h-[300px] w-[300px] sm:h-[500px] sm:w-[500px] rounded-full bg-[#E8BC70]/8 blur-[100px] sm:blur-[150px]" />
      </div>

      {/* Top Application Header & Profile Taskbar */}
      <div className="relative z-50">
        <Navbar
          currentUser={currentUser}
          mode={mode}
          notifications={notifications}
          onOpenAuth={(tab) => {
            setAuthInitialTab(tab || "login");
            setAuthModalOpen(true);
          }}
          onOpenProfile={() => setProfileModalOpen(true)}
          onSwitchMode={handleSwitchMode}
          onSignOut={handleSignOut}
          onNavigateTab={(tab) => setActiveTab(tab)}
          activeTab={activeTab}
          pendingMatchesCount={matches.filter((m) => m.status === "pending").length}
          pendingClaimsCount={claims.filter((c) => c.status === "pending").length}
        />
      </div>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 w-full max-w-full overflow-x-hidden">
        {/* =========================================================================
            1. LANDING PAGE (Unauthenticated or 'home' tab)
        ========================================================================== */}
        {(!currentUser || activeTab === "home") && (
          <div className="animate-fadeIn">
            <LandingHero
              onGetStarted={() => {
                if (currentUser) {
                  setActiveTab("dashboard");
                } else {
                  setAuthInitialTab("register");
                  setAuthModalOpen(true);
                }
              }}
              onExplore={() => {
                const el = document.getElementById("how-it-works");
                if (el) {
                  el.scrollIntoView({ behavior: "smooth" });
                  window.history.pushState(null, "", "#how-it-works");
                }
              }}
            />
            <HowItWorksSection />
            <WhyFindrSection />
            <FaqSection />
          </div>
        )}

        {/* =========================================================================
            2. USER MODE WORKSPACES (when logged in and mode === 'user')
        ========================================================================== */}
        {currentUser && mode === "user" && (
          <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 pb-24 md:pb-8 sm:px-6 lg:px-8">
            {/* ------------------- USER DASHBOARD ------------------- */}
            {activeTab === "dashboard" && (
              <div className="space-y-8 animate-fadeIn">
                {/* Welcome Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 sm:p-6 md:p-8 shadow-sm">
                  <div className="max-w-2xl">
                    <span className="rounded-full bg-[#EEF4F0] px-3 py-1 text-xs font-semibold text-[#286B65] border border-[#C8E2DE]">
                      Campus Student Portal
                    </span>
                    <h2 className="mt-3 text-xl sm:text-2xl md:text-3xl font-bold text-[#263331]">
                      Welcome back, {currentUser.full_name || currentUser.name || "User"}!
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-[#697773] leading-relaxed">
                      Lost an item or found someone&apos;s belonging? Use the quick actions below.
                      FINDR&apos;s 65–25–10 AI engine monitors reports 24/7 with human staff supervision.
                    </p>
                  </div>

                  {/* Dual Prominent Actions */}
                  <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
                    <button
                      onClick={() => {
                        resetReportForm();
                        setFormType("lost");
                        setActiveTab("report-lost");
                      }}
                      className="flex items-center justify-center gap-2.5 rounded-2xl bg-[#B83E3E] px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#A33535] transition min-h-[46px] w-full sm:w-auto"
                    >
                      <PlusCircle className="h-5 w-5" />
                      <span>Report a Lost Item</span>
                    </button>

                    <button
                      onClick={() => {
                        resetReportForm();
                        setFormType("found");
                        setActiveTab("report-found");
                      }}
                      className="flex items-center justify-center gap-2.5 rounded-2xl bg-[#286B65] px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#1F544F] transition min-h-[46px] w-full sm:w-auto"
                    >
                      <PlusCircle className="h-5 w-5" />
                      <span>Report a Found Item</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("browse")}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] px-5 py-3.5 text-sm font-semibold text-[#263331] hover:bg-[#EEF4F0] hover:border-[#91ADA0] transition min-h-[46px] w-full sm:w-auto shadow-sm"
                    >
                      <Search className="h-4 w-4" />
                      <span>Browse Campus Reports</span>
                    </button>
                  </div>
                </div>

                {/* Dashboard Metrics */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 sm:p-4 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#697773] font-medium">My Active Reports</span>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#263331]">{myReports.length}</p>
                    <span className="text-[11px] text-[#286B65] mt-1 block font-medium">Active in database</span>
                  </div>

                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 sm:p-4 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#697773] font-medium">My Active Claims</span>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#263331]">{claims.length}</p>
                    <span className="text-[11px] text-[#B57E24] mt-1 block font-medium">Under staff review</span>
                  </div>

                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 sm:p-4 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#697773] font-medium">Campus Reports</span>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#263331]">{reports.length}</p>
                    <span className="text-[11px] text-[#2B7855] mt-1 block font-medium">Total indexed</span>
                  </div>

                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 sm:p-4 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#697773] font-medium">AI Matches Flagged</span>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#263331]">{matches.length}</p>
                    <span className="text-[11px] text-[#645598] mt-1 block font-medium">Supervised pairings</span>
                  </div>
                </div>

                {/* Section: My Reports Live Status Trackers */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#263331]">My Active Reports & Status Tracking</h3>
                      <p className="text-xs text-[#697773]">
                        Status tracking powered by verified database records and AI analysis.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("my-reports")}
                      className="text-xs font-semibold text-[#286B65] hover:underline flex items-center gap-1"
                    >
                      View All Reports <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {myReports.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#E4E8E2] bg-[#FFFFFF] p-8 text-center shadow-sm">
                      <Briefcase className="mx-auto h-10 w-10 text-[#8C9995] mb-2" />
                      <h4 className="text-sm font-semibold text-[#263331]">No active reports yet</h4>
                      <p className="mt-1 text-xs text-[#697773] max-w-sm mx-auto">
                        If you have lost an item or discovered a lost belonging on campus, report it now to trigger AI matching.
                      </p>
                      <button
                        onClick={() => {
                          setFormType("lost");
                          setActiveTab("report-lost");
                        }}
                        className="mt-4 rounded-xl bg-[#286B65] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F544F] transition shadow-sm"
                      >
                        Report a Belonging
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {myReports.slice(0, 4).map((r) => {
                        const relMatch = matches.find(
                          (m) => m.lost_report_id === r.id || m.found_report_id === r.id
                        );
                        return (
                          <ReportStatusTracker
                            key={r.id}
                            report={r}
                            match={relMatch}
                            onViewMatch={() => setActiveTab("my-reports")}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ------------------- REPORT LOST / FOUND FORM ------------------- */}
            {(activeTab === "report-lost" || activeTab === "report-found") && (
              <div className="max-w-2xl mx-auto animate-fadeIn">
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className="mb-4 text-xs font-semibold text-[#697773] hover:text-[#263331] flex items-center gap-1 transition"
                >
                  ← Back to Dashboard
                </button>

                <div className="rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 sm:p-6 md:p-8 shadow-sm">
                  {/* Form Title & Context */}
                  <div className="border-b border-[#E4E8E2] pb-4 mb-6">
                    <span
                      className={`inline-block rounded px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                        formType === "lost"
                          ? "bg-[#FDEEEE] text-[#B83E3E] border border-[#F5BDBD]"
                          : "bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]"
                      }`}
                    >
                      {formType === "lost" ? "Report Lost Item" : "Report Found Item"}
                    </span>
                    <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[#263331]">
                      {formType === "lost"
                        ? "What did you lose on campus?"
                        : "What item did you find?"}
                    </h2>
                    <p className="mt-1 text-xs text-[#697773]">
                      {formType === "lost"
                        ? "Provide details to help FINDR AI and campus staff identify your item."
                        : "Thank you for helping reunite a belonging! Details will be displayed safely."}
                    </p>
                  </div>

                  {formSuccessReceipt ? (
                    <div className="py-8 text-center animate-fade-in-up">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF5EE] border border-[#BFE3D0] text-[#2B7855] mb-4 shadow-sm">
                        <CheckCircle2 className="h-8 w-8 text-[#2B7855]" />
                      </div>
                      <h3 className="text-2xl font-bold text-[#263331]">Report Successfully Recorded!</h3>
                      <p className="mt-2 text-xs text-[#697773] max-w-md mx-auto leading-relaxed">
                        Reference Number:{" "}
                        <span className="font-mono font-bold text-[#286B65] bg-[#EEF4F0] px-2 py-0.5 rounded border border-[#C8E2DE]">
                          #FNDR-{formType[0].toUpperCase()}-{formSuccessReceipt.id.toString().padStart(4, "0")}
                        </span>
                      </p>

                      {/* 3-Step Next Steps Roadmap */}
                      <div className="mt-6 max-w-lg mx-auto rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] p-4 text-left">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#286B65] block mb-3">
                          What happens next:
                        </span>
                        <div className="space-y-3 text-xs">
                          <div className="flex items-start gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#286B65] text-white text-[10px] font-bold">
                              1
                            </span>
                            <p className="text-[#697773]">
                              <strong className="text-[#263331]">Multimodal AI Indexing:</strong> Features extracted into vector space for 65-25-10 scanning.
                            </p>
                          </div>
                          <div className="flex items-start gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#286B65] text-white text-[10px] font-bold">
                              2
                            </span>
                            <p className="text-[#697773]">
                              <strong className="text-[#263331]">24/7 Candidate Scanner:</strong> Continuous automated cross-referencing against new campus reports.
                            </p>
                          </div>
                          <div className="flex items-start gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#286B65] text-white text-[10px] font-bold">
                              3
                            </span>
                            <p className="text-[#697773]">
                              <strong className="text-[#263331]">Staff Supervisory Review:</strong> Human supervisors verify candidate matches before contact disclosure.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-wrap justify-center gap-3">
                        <button
                          onClick={() => {
                            resetReportForm();
                            setActiveTab("my-reports");
                          }}
                          className="rounded-xl bg-[#286B65] px-6 py-3 text-xs font-semibold text-white shadow-sm hover:bg-[#1F544F] transition"
                        >
                          View in My Reports Tracker →
                        </button>
                        <button
                          onClick={resetReportForm}
                          className="rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-5 py-3 text-xs font-semibold text-[#263331] hover:bg-[#EEF4F0] transition shadow-sm"
                        >
                          Submit Another Report
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleReportSubmit} className="space-y-5">
                      {formError && (
                        <div className="flex items-center gap-2 rounded-xl border border-[#F5BDBD] bg-[#FDEEEE] p-3.5 text-xs text-[#B83E3E]">
                          <AlertCircle className="h-4 w-4 shrink-0 text-[#B83E3E]" />
                          <span>{formError}</span>
                        </div>
                      )}

                      {/* Title */}
                      <div>
                        <label className="block text-xs font-semibold text-[#263331] mb-1">
                          Item Name / Title <span className="text-[#286B65]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g. Blue Hydro Flask Water Bottle, HP Spectre Laptop..."
                          className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                        />
                      </div>

                      {/* Category & Campus Location */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-[#263331] mb-1">
                            Category <span className="text-[#286B65]">*</span>
                          </label>
                          <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                          >
                            {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                              <option key={cat} value={cat} className="bg-[#FFFFFF]">
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#263331] mb-1">
                            Campus Location <span className="text-[#286B65]">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Enter the location where you lost/found the item"
                            className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                          />
                        </div>
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block text-xs font-semibold text-[#263331] mb-1">
                          General Description <span className="text-[#286B65]">*</span>
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Describe color, size, condition, and any contextual info..."
                          className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none leading-relaxed shadow-sm"
                        />
                      </div>

                      {/* Brand & Color */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#263331] mb-1">Brand (Optional)</label>
                          <input
                            type="text"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder="e.g. Apple, Nike, Casio"
                            className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#263331] mb-1">Color (Optional)</label>
                          <input
                            type="text"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            placeholder="e.g. Matte Black, Navy Blue"
                            className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                          />
                        </div>
                      </div>

                      {/* Distinctive Secret (ONLY FOR LOST ITEMS - Protected Ownership Proof) */}
                      {formType === "lost" && (
                        <div className="rounded-2xl border border-[#C8E2DE] bg-[#EAF3F2] p-4">
                          <div className="flex items-center gap-2 mb-1">
                            <Lock className="h-4 w-4 text-[#286B65]" />
                            <label className="text-xs font-bold text-[#286B65]">
                              Private Distinguishing Secret (Staff Verification Proof)
                            </label>
                          </div>
                          <p className="text-[11px] text-[#697773] mb-2 leading-relaxed">
                            A hidden mark, serial code, sticker, or engraving.{" "}
                            <span className="text-[#286B65] font-semibold">
                              This is withheld from public view
                            </span>{" "}
                            and used by campus staff to verify that the item is genuinely yours.
                          </p>
                          <input
                            type="text"
                            value={distinctiveSecret}
                            onChange={(e) => setDistinctiveSecret(e.target.value)}
                            placeholder="e.g. Scratch near charging port, small sticker on bottom right"
                            className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] shadow-sm"
                          />
                        </div>
                      )}

                      {/* Image Upload */}
                      <div>
                        <label className="block text-xs font-semibold text-[#263331] mb-1">
                          Photograph (Optional for lost, highly recommended for found)
                        </label>
                        <div className="mt-1 flex items-center gap-4">
                          <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E4E8E2] bg-[#F7F7F2] px-4 py-6 text-center cursor-pointer hover:border-[#286B65] transition w-full min-h-[56px]">
                            <span className="text-xs font-semibold text-[#286B65]">
                              {selectedFile ? selectedFile.name : "Tap to take photo or choose from library"}
                            </span>
                            <span className="text-[10px] text-[#697773] mt-1">
                              JPEG, PNG, WEBP (Multimodal Vision feature extraction for 65% match score)
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>
                          {filePreview && (
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E4E8E2] shadow-sm">
                              <Image
                                src={filePreview}
                                alt="Preview"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Associated Profile Info Confirmation */}
                      <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3 text-xs text-[#697773]">
                        <span className="text-[10px] uppercase font-bold text-[#8C9995] block">
                          Report Attribution
                        </span>
                        <p className="text-[#263331] mt-0.5 font-medium">
                          Associated with {currentUser.full_name || currentUser.name || "User"} ({currentUser.email} | {currentUser.phone || "No phone"})
                        </p>
                      </div>

                      {/* Submit CTA */}
                      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab("dashboard")}
                          className="flex items-center justify-center rounded-xl px-4 py-2.5 text-xs font-semibold text-[#697773] hover:text-[#263331] transition min-h-[44px] sm:min-h-[38px]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#286B65] px-6 py-3 text-xs font-bold text-white shadow-md shadow-[#286B65]/20 hover:bg-[#1F544F] transition disabled:opacity-50 min-h-[46px] sm:min-h-[40px]"
                        >
                          {submitting ? "Analyzing & Recording..." : "Submit Report"}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* ------------------- BROWSE CAMPUS REPORTS ------------------- */}
            {activeTab === "browse" && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#263331]">Browse Campus Reports</h2>
                  <p className="text-xs text-[#697773] mt-1">
                    Inspect active lost and found reports. Personal contact information remains strictly protected.
                  </p>
                </div>

                {/* Filter Controls Bar */}
                <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 sm:p-4 space-y-3 shadow-sm">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
                    {/* Search Bar */}
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9995]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search item name, brand, or keywords..."
                        className="w-full rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] pl-9 pr-3 py-2.5 sm:py-2 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px]"
                      />
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                      {/* Type Toggle Pills */}
                      <div className="flex rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-1 flex-1 sm:flex-initial">
                        {(["all", "lost", "found"] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => setBrowseTypeFilter(t)}
                            className={`flex-1 sm:flex-initial rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition min-h-[36px] flex items-center justify-center ${
                              browseTypeFilter === t
                                ? "bg-[#286B65] text-white shadow-sm"
                                : "text-[#697773] hover:text-[#263331]"
                            }`}
                          >
                            {t === "all" ? "All Items" : t}
                          </button>
                        ))}
                      </div>

                      {/* Location Dropdown */}
                      <select
                        value={browseLocationFilter}
                        onChange={(e) => setBrowseLocationFilter(e.target.value)}
                        className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] px-3 py-2 sm:py-1.5 text-xs text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] w-full sm:w-auto font-medium"
                      >
                        {CAMPUS_LOCATIONS.map((loc) => (
                          <option key={loc} value={loc} className="bg-[#FFFFFF]">
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Category Pills - Touch swipeable rail */}
                  <div className="flex gap-2 overflow-x-auto no-scrollbar flex-nowrap py-1 border-t border-[#E4E8E2] -mx-1 px-1">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setBrowseCategoryFilter(cat)}
                        className={`shrink-0 rounded-lg px-3 py-1.5 text-xs sm:text-[11px] font-medium transition min-h-[36px] flex items-center whitespace-nowrap ${
                          browseCategoryFilter === cat
                            ? "bg-[#EAF3F2] text-[#286B65] border border-[#286B65]/30 font-semibold"
                            : "bg-[#F7F7F2] text-[#697773] hover:text-[#263331] border border-[#E4E8E2]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reports Grid */}
                {filteredReports.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E4E8E2] bg-[#FFFFFF] p-12 text-center shadow-sm">
                    <Search className="mx-auto h-10 w-10 text-[#8C9995] mb-2" />
                    <h3 className="text-sm font-semibold text-[#263331]">No matching campus reports found</h3>
                    <p className="mt-1 text-xs text-[#697773]">
                      Try broadening your search query or changing category and location filters.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredReports.map((report) => {
                      const isLost = report.type === "lost";
                      const isFound = report.type === "found";
                      return (
                        <div
                          key={report.id}
                          className="group flex flex-col justify-between rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#286B65]/40 hover:shadow-md"
                        >
                          <div>
                            {/* Card Top Pill */}
                            <div className="flex items-center justify-between mb-3">
                              <span
                                className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                                  isLost
                                    ? "bg-[#FDEEEE] text-[#B83E3E] border border-[#F5BDBD]"
                                    : "bg-[#EEF4F0] text-[#286B65] border border-[#C8E2DE]"
                                }`}
                              >
                                {isLost ? "Lost Item" : "Found Item"}
                              </span>
                              <span className="font-mono text-[10px] text-[#8C9995]">
                                #FNDR-{report.type[0].toUpperCase()}-{report.id.toString().padStart(4, "0")}
                              </span>
                            </div>

                            {/* Image thumbnail if available */}
                            {report.image_path && (() => {
                              const resolvedUrl = formatImageUrl(report.image_path);
                              if (!resolvedUrl) return null;
                              return (
                                <div className="relative mb-3 h-40 w-full overflow-hidden rounded-xl border border-[#E4E8E2] bg-[#F7F7F2]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={resolvedUrl}
                                    alt={report.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    onError={(e) => {
                                      const container = e.currentTarget.parentElement;
                                      if (container) container.style.display = "none";
                                    }}
                                  />
                                </div>
                              );
                            })()}

                            <h3 className="text-base font-bold text-[#263331]">{report.title}</h3>
                            <p className="mt-1 text-xs text-[#697773] line-clamp-2 leading-relaxed">
                              {report.description}
                            </p>

                            <div className="mt-4 space-y-1.5 text-[11px] text-[#697773] border-t border-[#E4E8E2] pt-3">
                              <div className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-[#286B65]" />
                                <span>{report.location}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Tag className="h-3.5 w-3.5 text-[#286B65]" />
                                <span>{report.category}</span>
                                {report.color && <span>• {report.color}</span>}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-[#286B65]" />
                                <span>{report.date_lost_found || report.created_at.slice(0, 10)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Action Button: "This Might Be Mine" on Found items */}
                          <div className="mt-5 pt-3 border-t border-[#E4E8E2]">
                            {isFound ? (
                              <button
                                onClick={() => {
                                  setSelectedReportForClaim(report);
                                  setClaimModalOpen(true);
                                }}
                                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#EAF3F2] border border-[#286B65]/30 py-3 sm:py-2.5 text-xs font-semibold text-[#286B65] hover:bg-[#286B65] hover:text-white transition shadow-sm min-h-[44px] sm:min-h-[38px]"
                              >
                                <Sparkles className="h-4 w-4" />
                                <span>This Might Be Mine</span>
                              </button>
                            ) : (
                              <div className="flex items-center justify-between text-[11px] text-[#697773] py-1">
                                <span>Status: <strong className="text-[#263331] font-semibold">{report.status}</strong></span>
                                <span>🔒 Contact Protected</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ------------------- MY REPORTS & STATUS TRACKER ------------------- */}
            {activeTab === "my-reports" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#263331]">My Reports & Progress Tracking</h2>
                    <p className="text-xs text-[#697773] mt-1">
                      Monitor your submissions, view AI candidates, and track supervisor verification milestones.
                    </p>
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        resetReportForm();
                        setFormType("lost");
                        setActiveTab("report-lost");
                      }}
                      className="w-full sm:w-auto flex items-center justify-center rounded-xl bg-[#286B65] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F544F] transition min-h-[44px] sm:min-h-[38px] shadow-sm"
                    >
                      + New Lost Report
                    </button>
                  </div>
                </div>

                {/* Claims section if user has claims */}
                {claims.length > 0 && (
                  <div className="rounded-2xl border border-[#FAD9B5] bg-[#FEF7EB] p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-[#B57E24] flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      My Submitted Ownership Claims ({claims.length})
                    </h3>
                    <div className="mt-3 space-y-3">
                      {claims.map((c) => (
                        <div
                          key={c.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3.5 shadow-sm"
                        >
                          <div>
                            <span className="text-xs font-bold text-[#263331]">
                              Claim on: &ldquo;{c.report?.title || `Report #${c.report_id}`}&rdquo;
                            </span>
                            <p className="text-[11px] text-[#697773] mt-0.5">
                              Submitted: {new Date(c.created_at).toLocaleDateString()}
                            </p>
                            {c.staff_notes && (
                              <p className="text-[11px] text-[#B57E24] mt-1 bg-[#FEF7EB] p-1.5 rounded border border-[#E8BC70]/40">
                                Staff note: {c.staff_notes}
                              </p>
                            )}
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              c.status === "approved"
                                ? "bg-[#EAF5EE] text-[#2B7855] border border-[#BFE3D0]"
                                : c.status === "rejected"
                                ? "bg-[#FDEEEE] text-[#B83E3E] border border-[#F5BDBD]"
                                : "bg-[#FEF7EB] text-[#B57E24] border border-[#FAD9B5]"
                            }`}
                          >
                            {c.status.replace("_", " ")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reports with Status Trackers */}
                {myReports.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E4E8E2] bg-[#FFFFFF] p-12 text-center shadow-sm">
                    <FileText className="mx-auto h-12 w-12 text-[#8C9995] mb-2" />
                    <h3 className="text-base font-semibold text-[#263331]">No reports recorded</h3>
                    <p className="mt-1 text-xs text-[#697773]">
                      Submit a lost or found item report to track its progress across review stages.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {myReports.map((report) => {
                      const relMatch = matches.find(
                        (m) => m.lost_report_id === report.id || m.found_report_id === report.id
                      );
                      const relClaim = claims.find((c) => c.report_id === report.id);
                      return (
                        <ReportStatusTracker
                          key={report.id}
                          report={report}
                          match={relMatch}
                          claim={relClaim}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            3. STAFF MODE WORKSPACES (when logged in and mode === 'staff')
        ========================================================================== */}
        {currentUser && mode === "staff" && (
          <div className="mx-auto max-w-7xl w-full min-w-0 px-4 py-6 sm:py-8 pb-24 md:pb-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
            {/* Staff Mode Top Bar / Supervisory Banner */}
            <div className="rounded-3xl border border-[#FAD9B5] bg-[#FEF7EB] p-4 sm:p-6 md:p-8 shadow-sm">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-[#B57E24] shrink-0" />
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#B57E24]">
                    Campus Staff Supervisory Workspace
                  </span>
                </div>
                <h2 className="mt-2 text-xl sm:text-2xl md:text-3xl font-bold text-[#263331] tracking-tight break-words">
                  Supervision & Verification Center
                </h2>
                <p className="text-xs sm:text-sm text-[#697773] mt-2 leading-relaxed break-words">
                  Logged in as {currentUser.full_name || currentUser.name || "Staff"} ({currentUser.role}). Review AI candidate pairings, verify claims, and coordinate releases across campus departments.
                </p>
              </div>
            </div>

            {/* STAFF TAB 1: OVERVIEW */}
            {activeTab === "staff-dashboard" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#697773]">Total Lost Reports</span>
                    <p className="mt-1 text-2xl font-bold text-[#263331]">
                      {reports.filter((r) => r.type === "lost").length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#697773]">Total Found Reports</span>
                    <p className="mt-1 text-2xl font-bold text-[#263331]">
                      {reports.filter((r) => r.type === "found").length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#B57E24] font-medium">Pending AI Matches</span>
                    <p className="mt-1 text-2xl font-bold text-[#B57E24]">
                      {matches.filter((m) => m.status === "pending").length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 card-interactive cursor-default shadow-sm">
                    <span className="text-xs text-[#2B7855] font-medium">Confirmed Reunions</span>
                    <p className="mt-1 text-2xl font-bold text-[#2B7855]">
                      {matches.filter((m) => m.status === "confirmed").length}
                    </p>
                  </div>
                </div>

                {/* Quick Queues overview */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-[#263331]">Latest AI Match Candidates</h3>
                      <button
                        onClick={() => setActiveTab("staff-matches")}
                        className="text-xs text-[#286B65] hover:underline font-semibold"
                      >
                        Open Queue
                      </button>
                    </div>
                    {matches.length === 0 ? (
                      <p className="text-xs text-[#697773] py-4 text-center">No AI candidates pending review.</p>
                    ) : (
                      <div className="space-y-2">
                        {matches.slice(0, 3).map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3 text-xs"
                          >
                            <div>
                              <span className="font-semibold text-[#263331]">
                                #{m.lost_report_id} ↔ #{m.found_report_id}
                              </span>
                              <p className="text-[11px] text-[#697773]">
                                Score: {Math.round((m.similarity_score || 0) * 100)}% ({m.status})
                              </p>
                            </div>
                            <button
                              onClick={() => setActiveTab("staff-matches")}
                              className="rounded-lg bg-[#EAF3F2] px-2.5 py-1 text-[11px] text-[#286B65] hover:bg-[#286B65] hover:text-white font-medium transition"
                            >
                              Review
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#E4E8E2] bg-[#FFFFFF] p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-[#263331]">Latest Ownership Claims</h3>
                      <button
                        onClick={() => setActiveTab("staff-claims")}
                        className="text-xs text-[#286B65] hover:underline font-semibold"
                      >
                        Open Queue
                      </button>
                    </div>
                    {claims.length === 0 ? (
                      <p className="text-xs text-[#697773] py-4 text-center">No student claims submitted yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {claims.slice(0, 3).map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3 text-xs"
                          >
                            <div>
                              <span className="font-semibold text-[#263331]">
                                {c.claimant?.full_name || `User #${c.claimant_id}`}
                              </span>
                              <p className="text-[11px] text-[#697773]">
                                Report #{c.report_id} · Status: {c.status}
                              </p>
                            </div>
                            <button
                              onClick={() => setActiveTab("staff-claims")}
                              className="rounded-lg bg-[#FEF7EB] px-2.5 py-1 text-[11px] text-[#B57E24] hover:bg-[#E8BC70] hover:text-[#263331] font-medium transition"
                            >
                              Review
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STAFF TAB 2: AI MATCH REVIEW */}
            {activeTab === "staff-matches" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#263331]">AI Candidate Pairings Queue</h3>
                  <p className="text-xs text-[#697773] mt-0.5">
                    Side-by-side comparison with 65–25–10 weighted breakdown. Approving forwards the match to student confirmation.
                  </p>
                </div>

                {matches.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E4E8E2] bg-[#FFFFFF] p-12 text-center shadow-sm">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#8C9995] mb-2" />
                    <p className="text-xs text-[#697773]">No match candidates in queue.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {matches.map((m) => {
                      const scorePct = Math.round((m.similarity_score || 0) * 100);
                      const embPct = typeof m.embedding_score === "number" ? Math.round(m.embedding_score * 100) : "N/A";
                      const attrPct = typeof m.attribute_score === "number" ? Math.round(m.attribute_score * 100) : "N/A";
                      const locPct = typeof m.location_score === "number" ? Math.round(m.location_score * 100) : "N/A";

                      return (
                        <div
                          key={m.id}
                          className="rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-6 shadow-sm space-y-5"
                        >
                          {/* Match Header */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E8E2] pb-4">
                            <div>
                              <span className="font-mono text-xs font-bold text-[#286B65]">
                                Match Candidate #{m.id} ({m.matching_method.toUpperCase()})
                              </span>
                              <h4 className="text-base font-bold text-[#263331] mt-0.5">
                                Overall Confidence Score: {scorePct}%
                              </h4>
                            </div>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                m.status === "confirmed"
                                  ? "bg-[#EAF5EE] text-[#2B7855] border border-[#BFE3D0]"
                                  : m.status === "dismissed"
                                  ? "bg-[#FDEEEE] text-[#B83E3E] border border-[#F5BDBD]"
                                  : "bg-[#FEF7EB] text-[#B57E24] border border-[#FAD9B5]"
                              }`}
                            >
                              Status: {m.status}
                            </span>
                          </div>

                          {/* 65-25-10 Breakdown Pills with Meters */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 rounded-2xl border border-[#E4E8E2] bg-[#F7F7F2] p-3.5 text-center">
                            <div>
                              <span className="text-[10px] text-[#697773] block font-semibold">
                                65% Multimodal Vector
                              </span>
                              <span className="text-sm font-bold text-[#286B65] font-mono">
                                {embPct}%
                              </span>
                              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E4E8E2] overflow-hidden">
                                <div
                                  className="h-full bg-[#286B65] rounded-full"
                                  style={{ width: `${typeof embPct === "number" ? embPct : 0}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#697773] block font-semibold">
                                25% Visual Attributes
                              </span>
                              <span className="text-sm font-bold text-[#645598] font-mono">
                                {attrPct}%
                              </span>
                              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E4E8E2] overflow-hidden">
                                <div
                                  className="h-full bg-[#645598] rounded-full"
                                  style={{ width: `${typeof attrPct === "number" ? attrPct : 0}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#697773] block font-semibold">
                                10% Campus Location
                              </span>
                              <span className="text-sm font-bold text-[#B57E24] font-mono">
                                {locPct}%
                              </span>
                              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E4E8E2] overflow-hidden">
                                <div
                                  className="h-full bg-[#E8BC70] rounded-full"
                                  style={{ width: `${typeof locPct === "number" ? locPct : 0}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Side-by-side comparison */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Lost Report Card */}
                            <div className="rounded-2xl border border-[#F5BDBD] bg-[#FDEEEE]/40 p-4">
                              <span className="text-[10px] uppercase font-bold text-[#B83E3E] block">
                                Lost Item Report #{m.lost_report_id}
                              </span>
                              <h5 className="text-sm font-bold text-[#263331] mt-1">
                                {m.lost_report?.title || "Lost Item"}
                              </h5>
                              <p className="text-xs text-[#697773] mt-1">{m.lost_report?.description}</p>
                              <div className="mt-3 text-[11px] text-[#697773] space-y-1">
                                <div>Location: {m.lost_report?.location}</div>
                                <div>Category: {m.lost_report?.category}</div>
                                {m.lost_report?.distinctive_secret && (
                                  <div className="text-[#286B65] font-semibold bg-[#EAF3F2] p-1.5 rounded border border-[#C8E2DE]">
                                    Private Secret: {m.lost_report.distinctive_secret}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Found Report Card */}
                            <div className="rounded-2xl border border-[#C8E2DE] bg-[#EAF3F2]/40 p-4">
                              <span className="text-[10px] uppercase font-bold text-[#286B65] block">
                                Found Item Report #{m.found_report_id}
                              </span>
                              <h5 className="text-sm font-bold text-[#263331] mt-1">
                                {m.found_report?.title || "Found Item"}
                              </h5>
                              <p className="text-xs text-[#697773] mt-1">{m.found_report?.description}</p>
                              <div className="mt-3 text-[11px] text-[#697773] space-y-1">
                                <div>Location: {m.found_report?.location}</div>
                                <div>Category: {m.found_report?.category}</div>
                              </div>
                            </div>
                          </div>

                          {/* Explanation */}
                          {m.explanation && (
                            <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3 text-xs text-[#697773]">
                              <span className="font-semibold text-[#263331] block mb-0.5">AI Explanation:</span>
                              {m.explanation}
                            </div>
                          )}

                          {/* Staff Decision Actions */}
                          {m.status === "pending" && (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
                              <button
                                onClick={() => handleMatchAction(m.id, "dismiss", "Candidate rejected by staff")}
                                className="flex items-center justify-center rounded-xl border border-[#F5BDBD] bg-[#FDEEEE] px-4 py-2.5 text-xs font-semibold text-[#B83E3E] hover:bg-[#F9DADA] transition min-h-[42px] sm:min-h-[38px]"
                              >
                                Reject Candidate
                              </button>
                              <button
                                onClick={() =>
                                  handleMatchAction(
                                    m.id,
                                    "approve_candidate",
                                    "Approved for student confirmation"
                                  )
                                }
                                className="flex items-center justify-center rounded-xl bg-[#286B65] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F544F] shadow-sm transition min-h-[42px] sm:min-h-[38px]"
                              >
                                Approve for Student Confirmation
                              </button>
                              <button
                                onClick={() =>
                                  handleMatchAction(
                                    m.id,
                                    "confirm",
                                    "Direct staff verification and disclosure authorization"
                                  )
                                }
                                className="flex items-center justify-center rounded-xl bg-[#2B7855] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#236647] shadow-sm transition min-h-[42px] sm:min-h-[38px]"
                              >
                                Finalize & Unlock Contact
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* STAFF TAB 3: OWNERSHIP CLAIMS QUEUE */}
            {activeTab === "staff-claims" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#263331]">Ownership Claims Queue (&ldquo;This Might Be Mine&rdquo;)</h3>
                  <p className="text-xs text-[#697773] mt-0.5">
                    Claims submitted by students against found campus items. Inspect identifying details before authorizing contact.
                  </p>
                </div>

                {claims.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E4E8E2] bg-[#FFFFFF] p-12 text-center shadow-sm">
                    <UserCheck className="mx-auto h-10 w-10 text-[#8C9995] mb-2" />
                    <p className="text-xs text-[#697773]">No ownership claims in queue.</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {claims.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-6 shadow-sm space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E8E2] pb-3">
                          <div>
                            <span className="font-mono text-xs font-bold text-[#B57E24]">
                              Claim #{c.id} on Report #{c.report_id}
                            </span>
                            <h4 className="text-base font-bold text-[#263331] mt-0.5">
                              Found Item: &ldquo;{c.report?.title}&rdquo;
                            </h4>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              c.status === "approved"
                                ? "bg-[#EAF5EE] text-[#2B7855] border border-[#BFE3D0]"
                                : c.status === "rejected"
                                ? "bg-[#FDEEEE] text-[#B83E3E] border border-[#F5BDBD]"
                                : "bg-[#FEF7EB] text-[#B57E24] border border-[#FAD9B5]"
                            }`}
                          >
                            {c.status.replace("_", " ")}
                          </span>
                        </div>

                        {/* Claimant Profile Info */}
                        <div className="rounded-2xl border border-[#C8E2DE] bg-[#EEF4F0] p-4 text-xs">
                          <span className="text-[10px] uppercase font-bold text-[#286B65] block mb-1">
                            Claimant Academic Identity
                          </span>
                          <p className="text-[#263331] font-semibold">
                            {c.claimant?.full_name} ({c.claimant?.email})
                          </p>
                          <p className="text-[#697773] mt-0.5">
                            Phone: {c.claimant?.phone || "Not provided"} · Year: {c.claimant?.academic_year} · Branch: {c.claimant?.branch} · Section: {c.claimant?.section}
                          </p>
                        </div>

                        {/* Evidence & Identifying Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3.5">
                            <span className="font-semibold text-[#697773] block mb-1">Claim Reason:</span>
                            <p className="text-[#263331]">{c.claim_reason}</p>
                          </div>
                          <div className="rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] p-3.5">
                            <span className="font-semibold text-[#697773] block mb-1">
                              Distinctive Proof Provided:
                            </span>
                            <p className="text-[#263331] font-medium">{c.identifying_details}</p>
                            {c.additional_evidence && (
                              <p className="mt-1.5 text-[#697773] border-t border-[#E4E8E2] pt-1">
                                Additional: {c.additional_evidence}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        {c.status === "pending" && (
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
                            <button
                              onClick={() => handleClaimAction(c.id, "rejected", "Evidence provided does not match item")}
                              className="flex items-center justify-center rounded-xl border border-[#F5BDBD] bg-[#FDEEEE] px-4 py-2.5 text-xs font-semibold text-[#B83E3E] hover:bg-[#F9DADA] transition min-h-[42px] sm:min-h-[38px]"
                            >
                              Reject Claim
                            </button>
                            <button
                              onClick={() => handleClaimAction(c.id, "more_info_needed", "Please specify distinctive marks")}
                              className="flex items-center justify-center rounded-xl border border-[#FAD9B5] bg-[#FEF7EB] px-4 py-2.5 text-xs font-semibold text-[#B57E24] hover:bg-[#FDECCD] transition min-h-[42px] sm:min-h-[38px]"
                            >
                              Request More Info
                            </button>
                            <button
                              onClick={() => handleClaimAction(c.id, "approved", "Ownership verified by staff supervisor")}
                              className="flex items-center justify-center rounded-xl bg-[#2B7855] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#236647] shadow-sm transition min-h-[42px] sm:min-h-[38px]"
                            >
                              Approve Ownership & Unlock Contact
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* STAFF TAB 4: MANUAL MATCHING */}
            {activeTab === "staff-manual" && (
              <div className="max-w-2xl mx-auto space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#263331]">Manual Match Pairing Tool</h3>
                  <p className="text-xs text-[#697773] mt-0.5">
                    If AI misses a match, staff can manually link any lost report with a found report.
                  </p>
                </div>

                <div className="rounded-3xl border border-[#E4E8E2] bg-[#FFFFFF] p-4 sm:p-6 md:p-8 shadow-sm">
                  {manualSuccess && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#BFE3D0] bg-[#EAF5EE] p-3.5 text-xs text-[#2B7855]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B7855]" />
                      <span>{manualSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handleCreateManualMatch} className="space-y-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#263331] mb-1">
                        Select Lost Report
                      </label>
                      <select
                        value={manualLostId || ""}
                        onChange={(e) => setManualLostId(Number(e.target.value) || null)}
                        required
                        className="w-full max-w-full min-w-0 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 text-sm sm:text-xs text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] truncate shadow-sm font-medium"
                      >
                        <option value="">-- Choose Lost Report --</option>
                        {reports
                          .filter((r) => r.type === "lost")
                          .map((r) => (
                            <option key={r.id} value={r.id} className="bg-[#FFFFFF]">
                              #{r.id} - {r.title} ({r.category} at {r.location})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#263331] mb-1">
                        Select Found Report
                      </label>
                      <select
                        value={manualFoundId || ""}
                        onChange={(e) => setManualFoundId(Number(e.target.value) || null)}
                        required
                        className="w-full max-w-full min-w-0 rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] px-3.5 py-2.5 text-sm sm:text-xs text-[#263331] focus:border-[#286B65] focus:outline-none min-h-[44px] sm:min-h-[38px] truncate shadow-sm font-medium"
                      >
                        <option value="">-- Choose Found Report --</option>
                        {reports
                          .filter((r) => r.type === "found")
                          .map((r) => (
                            <option key={r.id} value={r.id} className="bg-[#FFFFFF]">
                              #{r.id} - {r.title} ({r.category} at {r.location})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#263331] mb-1">
                        Staff Verification Reason / Notes
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={manualReason}
                        onChange={(e) => setManualReason(e.target.value)}
                        placeholder="Explain why these two reports are related..."
                        className="w-full rounded-xl border border-[#E4E8E2] bg-[#FFFFFF] p-3 text-sm sm:text-xs text-[#263331] placeholder-[#8C9995] focus:border-[#286B65] focus:outline-none leading-relaxed shadow-sm"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={manualSubmitting || !manualLostId || !manualFoundId}
                        className="w-full sm:w-auto rounded-xl bg-[#286B65] px-6 py-3 sm:py-2.5 text-xs font-bold text-white hover:bg-[#1F544F] transition disabled:opacity-50 min-h-[44px] sm:min-h-[38px] flex items-center justify-center shadow-sm"
                      >
                        {manualSubmitting ? "Linking..." : "Create Manual Match"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Global Modals */}
      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
          initialTab={authInitialTab}
        />
      )}

      {currentUser && (
        <>
          {profileModalOpen && (
            <ProfileModal
              isOpen={profileModalOpen}
              onClose={() => setProfileModalOpen(false)}
              currentUser={currentUser}
              onProfileUpdated={(updated) => {
                setCurrentUser(updated);
                localStorage.setItem("findr_user", JSON.stringify(updated));
              }}
            />
          )}

          {claimModalOpen && (
            <ClaimModal
              isOpen={claimModalOpen}
              onClose={() => setClaimModalOpen(false)}
              report={selectedReportForClaim}
              currentUser={currentUser}
              onClaimSuccess={fetchData}
            />
          )}
        </>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E4E8E2] bg-[#FFFFFF] py-8 text-center text-xs text-[#697773] w-full max-w-full overflow-hidden shadow-sm">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-bold text-[#263331]">FINDR Campus Platform</span>
            <span className="text-[#D2D9D0]">·</span>
            <span>Helping lost belongings find their way back</span>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-4 text-[#697773]">
            <span>65-25-10 AI Multimodal Engine</span>
            <span className="text-[#D2D9D0]">·</span>
            <span>Campus Staff Supervised</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
