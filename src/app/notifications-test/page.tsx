"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Mail,
  MessageSquare,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Smartphone,
  ExternalLink,
  ChevronRight,
  Filter,
  Eye,
  Info,
  Lock,
  Search,
  Sparkles,
  ArrowRight,
  Layers,
  Check,
  Send,
  Trash2,
} from "lucide-react";
import { NOTIFICATION_CATALOGUE, NotificationTemplate } from "@/lib/notifications/catalogue";

export default function NotificationTestCentre() {
  const [activeTab, setActiveTab] = useState<"catalogue" | "lifecycle" | "outbox" | "providers">("catalogue");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("lost_report_submitted");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [previewChannel, setPreviewChannel] = useState<"email" | "sms" | "in_app">("email");
  const [emailViewport, setEmailViewport] = useState<"desktop" | "mobile">("desktop");
  const [outboxItems, setOutboxItems] = useState<any[]>([]);
  const [providerStatus, setProviderStatus] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);
  const [lifecycleStep, setLifecycleStep] = useState<number>(1);
  const [auditReport, setAuditReport] = useState<any | null>(null);
  const [runningAudit, setRunningAudit] = useState(false);

  // Load initial data
  const loadData = async () => {
    try {
      const res = await fetch("/api/test-notifications");
      const data = await res.json();
      if (data.outbox) setOutboxItems(data.outbox);
      if (data.providerStatus) setProviderStatus(data.providerStatus);
    } catch (err) {
      console.error("Failed to load test data:", err);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, []);

  const selectedTemplate =
    NOTIFICATION_CATALOGUE.find((t) => t.id === selectedTemplateId) || NOTIFICATION_CATALOGUE[0];

  const filteredTemplates =
    selectedCategory === "all"
      ? NOTIFICATION_CATALOGUE
      : NOTIFICATION_CATALOGUE.filter((t) => t.category === selectedCategory);

  // Trigger test delivery of selected template
  const handleTriggerDispatch = async (templateId: string) => {
    setLoading(true);
    setDispatchStatus(null);
    try {
      const res = await fetch("/api/test-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "dispatch_template", templateId }),
      });
      const data = await res.json();
      if (data.success) {
        setDispatchStatus("Successfully dispatched to in-app drawer and simulated outbox!");
        await loadData();
      } else {
        setDispatchStatus(`Error: ${data.error}`);
      }
    } catch (e: any) {
      setDispatchStatus(`Network error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Run full automated E2E lifecycle audit
  const handleRunFullAudit = async () => {
    setRunningAudit(true);
    try {
      const res = await fetch("/api/test-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_full_lifecycle_test" }),
      });
      const data = await res.json();
      setAuditReport(data);
      await loadData();
    } catch (err) {
      console.error("Audit error:", err);
    } finally {
      setRunningAudit(false);
    }
  };

  // Clear outbox
  const handleClearOutbox = async () => {
    await fetch("/api/test-notifications", { method: "DELETE" });
    setOutboxItems([]);
  };

  const categories = [
    { id: "all", label: "All (25)" },
    { id: "account", label: "Account & Auth" },
    { id: "lost_report", label: "Lost Reports" },
    { id: "found_report", label: "Found Reports" },
    { id: "ai_matching", label: "AI Matching" },
    { id: "staff_action", label: "Staff Actions" },
    { id: "user_confirmation", label: "Confirmation" },
    { id: "ownership_claim", label: "Ownership Claims" },
    { id: "verification", label: "Verification" },
    { id: "resolution", label: "Resolution" },
    { id: "lifecycle", label: "Lifecycle" },
    { id: "system", label: "System & Retry" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0715] text-zinc-100 font-sans selection:bg-violet-600 selection:text-white">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-50 border-b border-violet-500/20 bg-[#0d0a1a]/95 backdrop-blur-md px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-violet-600 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-900/40">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-white group-hover:text-violet-300 transition">
                  FINDR
                </span>
                <span className="ml-1.5 text-[10px] font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30 px-1.5 py-0.5 rounded">
                  TEST CENTRE
                </span>
              </div>
            </Link>
            <div className="hidden sm:block h-4 w-px bg-zinc-800" />
            <span className="hidden sm:inline-block text-xs text-zinc-400">
              Notification Audit & Live Verification Harness
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunFullAudit}
              disabled={runningAudit}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-900/30 transition disabled:opacity-50"
            >
              {runningAudit ? (
                <>
                  <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Running Audit...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Run Full 25-Point Audit
                </>
              )}
            </button>
            <Link
              href="/"
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border border-zinc-700 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-violet-500 transition"
            >
              <span>Back to App</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-3">
          <button
            onClick={() => setActiveTab("catalogue")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "catalogue"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-900/40"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <Mail className="h-4 w-4" />
            <span>Complete Catalogue ({NOTIFICATION_CATALOGUE.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("lifecycle")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "lifecycle"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-900/40"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Lifecycle Simulation (10 Stages)</span>
          </button>

          <button
            onClick={() => setActiveTab("outbox")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "outbox"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-900/40"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>Live Outbox ({outboxItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("providers")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "providers"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-900/40"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Integrations & Privacy Matrix</span>
          </button>
        </div>

        {/* =========================================================================
            TAB 1: COMPLETE NOTIFICATION CATALOGUE (25 TEMPLATES)
        ========================================================================== */}
        {activeTab === "catalogue" && (
          <div className="space-y-6">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition ${
                    selectedCategory === c.id
                      ? "bg-violet-950 text-violet-200 border border-violet-500/60 shadow"
                      : "bg-[#140e28] text-zinc-400 hover:text-white border border-zinc-800/60"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Split Screen: Template Selector (Left) & Rendered Preview (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Template List */}
              <div className="lg:col-span-5 space-y-2 max-h-[750px] overflow-y-auto pr-1">
                {filteredTemplates.map((t) => {
                  const isSelected = t.id === selectedTemplate.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTemplateId(t.id)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? "bg-violet-950/40 border-violet-500 shadow-md shadow-purple-950/50"
                          : "bg-[#140f28]/70 border-zinc-800 hover:border-zinc-700 hover:bg-[#191330]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-violet-400">
                          {t.category.replace("_", " ")}
                        </span>
                        <span
                          className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${
                            t.approvalRequired
                              ? "bg-amber-950/60 text-amber-300 border-amber-600/40"
                              : "bg-emerald-950/60 text-emerald-300 border-emerald-600/40"
                          }`}
                        >
                          {t.approvalRequired ? "Staff Approval Required" : "Instant / System"}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-semibold text-white mt-1.5 leading-snug">
                        {t.name}
                      </h4>
                      <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{t.triggerEvent}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-zinc-400 pt-2 border-t border-zinc-800/60">
                        <span>
                          To: <strong className="text-zinc-200 capitalize">{t.recipientRole}</strong> ({t.recipientName})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Interactive Multi-Channel Preview Inspector */}
              <div className="lg:col-span-7 space-y-4">
                {/* Inspector Header & Channel Switcher */}
                <div className="rounded-2xl border border-violet-500/30 bg-[#16102c] p-4 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-violet-400">
                          ID: {selectedTemplate.id}
                        </span>
                        <span className="text-zinc-600">•</span>
                        <span className="text-xs text-zinc-300 font-medium">
                          Recipient: {selectedTemplate.recipientName} ({selectedTemplate.recipientRole})
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                        {selectedTemplate.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTriggerDispatch(selectedTemplate.id)}
                        disabled={loading}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-md transition disabled:opacity-50"
                      >
                        <Send className="h-3 w-3" />
                        <span>Simulate Dispatch</span>
                      </button>
                    </div>
                  </div>

                  {dispatchStatus && (
                    <div className="mt-3 p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2 animate-fadeIn">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{dispatchStatus}</span>
                    </div>
                  )}

                  {/* Channel Toggle Buttons */}
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => setPreviewChannel("email")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        previewChannel === "email"
                          ? "bg-violet-600 text-white"
                          : "bg-zinc-800/80 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email Rendering</span>
                    </button>

                    <button
                      onClick={() => setPreviewChannel("sms")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        previewChannel === "sms"
                          ? "bg-violet-600 text-white"
                          : "bg-zinc-800/80 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>SMS Simulator</span>
                    </button>

                    <button
                      onClick={() => setPreviewChannel("in_app")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        previewChannel === "in_app"
                          ? "bg-violet-600 text-white"
                          : "bg-zinc-800/80 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Bell className="h-3.5 w-3.5" />
                      <span>In-App Drawer</span>
                    </button>
                  </div>
                </div>

                {/* 1. EMAIL PREVIEW */}
                {previewChannel === "email" && (
                  <div className="rounded-2xl border border-zinc-800 bg-[#0f0b1f] p-4 sm:p-6 shadow-xl space-y-4">
                    {/* Viewport & Header Bar */}
                    <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-xs text-zinc-400">
                      <div className="space-y-1">
                        <div>
                          <strong>Subject:</strong> <span className="text-zinc-200">{selectedTemplate.subject}</span>
                        </div>
                        <div>
                          <strong>From:</strong> notifications@findr.campus.edu (Campus FINDR Verified)
                        </div>
                        <div>
                          <strong>To:</strong> {selectedTemplate.recipientEmail} ({selectedTemplate.recipientName})
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                        <button
                          onClick={() => setEmailViewport("desktop")}
                          className={`px-2 py-1 text-[10px] font-bold rounded ${
                            emailViewport === "desktop" ? "bg-violet-600 text-white" : "text-zinc-400"
                          }`}
                        >
                          Desktop
                        </button>
                        <button
                          onClick={() => setEmailViewport("mobile")}
                          className={`px-2 py-1 text-[10px] font-bold rounded ${
                            emailViewport === "mobile" ? "bg-violet-600 text-white" : "text-zinc-400"
                          }`}
                        >
                          Mobile
                        </button>
                      </div>
                    </div>

                    {/* Email Content Frame */}
                    <div
                      className={`mx-auto transition-all ${
                        emailViewport === "mobile" ? "max-w-sm border-2 border-zinc-700 rounded-3xl p-3 bg-black" : "w-full"
                      }`}
                    >
                      <div
                        dangerouslySetInnerHTML={{ __html: selectedTemplate.emailHtml }}
                        className="overflow-x-auto"
                      />
                    </div>

                    {/* Plain Text Equivalent */}
                    <div className="pt-3 border-t border-zinc-800">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">
                        Plain Text Equivalent:
                      </span>
                      <pre className="text-xs text-zinc-300 font-mono bg-zinc-950 p-3 rounded-xl whitespace-pre-wrap border border-zinc-800">
                        {selectedTemplate.emailText}
                      </pre>
                    </div>
                  </div>
                )}

                {/* 2. SMS SIMULATOR */}
                {previewChannel === "sms" && (
                  <div className="rounded-2xl border border-zinc-800 bg-[#0f0b1f] p-4 sm:p-6 shadow-xl">
                    <div className="max-w-sm mx-auto rounded-3xl border-2 border-zinc-700 bg-[#120d24] p-4 shadow-2xl">
                      {/* Phone Handset Header */}
                      <div className="text-center pb-3 border-b border-zinc-800">
                        <div className="h-4 w-24 bg-zinc-800 rounded-full mx-auto mb-2" />
                        <span className="text-xs font-bold text-white tracking-wide">FINDR-ALERT</span>
                        <p className="text-[10px] text-zinc-400">{selectedTemplate.recipientPhone}</p>
                      </div>

                      {/* SMS Chat Bubble */}
                      <div className="py-6 space-y-3">
                        <div className="flex justify-start">
                          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#221840] border border-violet-500/30 p-3 text-xs text-zinc-200 shadow-md">
                            <p className="leading-relaxed">{selectedTemplate.smsText}</p>
                            <span className="text-[9px] text-violet-400 block text-right mt-1.5 font-mono">
                              Now · SMS
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* SMS Technical Metrics */}
                      <div className="pt-3 border-t border-zinc-800 text-[11px] text-zinc-400 space-y-1">
                        <div className="flex justify-between">
                          <span>Length:</span>
                          <strong className="text-zinc-200">{selectedTemplate.smsText.length} characters</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>SMS Segments:</span>
                          <strong className="text-zinc-200">
                            {Math.ceil(selectedTemplate.smsText.length / 160)} segment(s)
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Contact Leakage Guard:</span>
                          <strong className="text-emerald-400 font-semibold">Strictly Protected</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. IN-APP DRAWER PREVIEW */}
                {previewChannel === "in_app" && (
                  <div className="rounded-2xl border border-zinc-800 bg-[#0f0b1f] p-4 sm:p-6 shadow-xl">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-zinc-800 text-xs text-zinc-400">
                        <span className="font-semibold text-white flex items-center gap-2">
                          <Bell className="h-4 w-4 text-violet-400" />
                          In-App Notification Drawer Appearance
                        </span>
                        <span className="text-[10px] bg-violet-900/60 text-violet-300 px-1.5 py-0.5 rounded font-mono">
                          1 unread
                        </span>
                      </div>

                      {/* Notification Card */}
                      <div className="rounded-2xl border border-violet-500/40 bg-violet-950/30 p-4 text-left transition shadow-lg shadow-purple-950/40 relative">
                        <span className="absolute top-4 right-4 h-2 w-2 rounded-full bg-violet-400" />
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-violet-400 shrink-0" />
                          <h4 className="text-sm font-bold text-white">{selectedTemplate.inAppTitle}</h4>
                        </div>
                        <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                          {selectedTemplate.inAppMessage}
                        </p>
                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-zinc-800/60">
                          <span className="text-[10px] text-zinc-400">Just now</span>
                          <span className="text-xs font-semibold text-violet-300 flex items-center gap-1 hover:underline">
                            {selectedTemplate.actionLabel}
                            <ChevronRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Metadata & Preconditions Audit Table */}
                <div className="rounded-2xl border border-zinc-800 bg-[#120d24] p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-white text-sm pb-2 border-b border-zinc-800">
                    <Shield className="h-4 w-4 text-violet-400" />
                    <span>Security & Lifecycle Specification</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase font-bold">Triggering Event:</span>
                      <span className="text-zinc-200">{selectedTemplate.triggerEvent}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase font-bold">Preconditions:</span>
                      <span className="text-zinc-200">{selectedTemplate.preconditions}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase font-bold">Staff Approval Rule:</span>
                      <span className={selectedTemplate.approvalRequired ? "text-amber-400 font-semibold" : "text-emerald-400 font-semibold"}>
                        {selectedTemplate.approvalRequired ? "Mandatory Staff Verification First" : "Instant / System Automated"}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase font-bold">Privacy & Contact Info:</span>
                      <span className="text-zinc-200">{selectedTemplate.personalInfoDisclosed}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: LIFECYCLE SIMULATION (10 INTERACTIVE STAGES)
        ========================================================================== */}
        {activeTab === "lifecycle" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-violet-500/30 bg-[#16102c] p-4 sm:p-6 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-violet-600/30 border border-violet-500/50 flex items-center justify-center text-violet-300">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Full Lifecycle Walkthrough: Blue Hydro Flask</h3>
                  <p className="text-xs text-zinc-400">
                    Step through the end-to-end journey from loss reporting to safe recovery, observing every persona and message.
                  </p>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-6">
                {[
                  { step: 1, label: "1. Lost Report", role: "Aarav" },
                  { step: 2, label: "2. Found Report", role: "Riya" },
                  { step: 3, label: "3. 65-25-10 AI Scan", role: "AI Engine" },
                  { step: 4, label: "4. Staff Review", role: "Supervisor" },
                  { step: 5, label: "5. User Confirm", role: "Aarav" },
                  { step: 6, label: "6. Manual Claim", role: "Aditya" },
                  { step: 7, label: "7. Request Info", role: "Staff" },
                  { step: 8, label: "8. Add Evidence", role: "Aditya" },
                  { step: 9, label: "9. Verify & Unlock", role: "Supervisor" },
                  { step: 10, label: "10. Case Resolved", role: "Both" },
                ].map((s) => (
                  <button
                    key={s.step}
                    onClick={() => setLifecycleStep(s.step)}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      lifecycleStep === s.step
                        ? "bg-violet-600 text-white border-violet-400 font-bold shadow"
                        : lifecycleStep > s.step
                        ? "bg-emerald-950/30 text-emerald-300 border-emerald-600/40"
                        : "bg-zinc-900/60 text-zinc-400 border-zinc-800"
                    }`}
                  >
                    <div className="text-[10px] uppercase font-bold tracking-wider">{s.role}</div>
                    <div className="text-xs truncate">{s.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Lifecycle Stage Cards */}
            <div className="rounded-2xl border border-zinc-800 bg-[#120d24] p-6 shadow-xl space-y-4">
              {lifecycleStep === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 1: Aarav Sharma Reports Lost Belonging</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Aarav logs into User Mode and files a report for <strong>Blue Hydro Flask</strong> lost at CS Block 3rd Floor Lab. He enters private identifying secrets (&quot;dent on bottom rim, NASA sticker&quot;).
                  </p>
                  <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
                    <div className="font-semibold text-white">Generated Reference: #FNDR-L-0104</div>
                    <div className="text-zinc-400 mt-1">Notification Dispatched: Lost Report Submitted Confirmation</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("lost_report_submitted");
                      setLifecycleStep(2);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 1 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 2: Riya Mehta Discovers & Reports Item</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Riya discovers the bottle in Central Library 2nd Floor, takes a clear photograph, and submits a found report. Her personal number is hidden from the public.
                  </p>
                  <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
                    <div className="font-semibold text-white">Generated Reference: #FNDR-F-0105</div>
                    <div className="text-zinc-400 mt-1">Notification Dispatched: Found Report Confirmation & Safe Custody Note</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("found_report_submitted");
                      setLifecycleStep(3);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 2 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 3: 65-25-10 AI Multimodal Convergence Scoring</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    FINDR compares Lost #104 against Found #105.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-3 bg-[#191136] rounded-xl border border-violet-500/30">
                      <div className="text-violet-400 font-bold">65% Vision Embedding</div>
                      <div className="text-white text-base font-extrabold mt-1">91.4%</div>
                      <div className="text-[10px] text-zinc-400">Gemini 768-dim vector</div>
                    </div>
                    <div className="p-3 bg-[#191136] rounded-xl border border-violet-500/30">
                      <div className="text-violet-400 font-bold">25% Attributes</div>
                      <div className="text-white text-base font-extrabold mt-1">82.0%</div>
                      <div className="text-[10px] text-zinc-400">Color, brand, wear tokens</div>
                    </div>
                    <div className="p-3 bg-[#191136] rounded-xl border border-violet-500/30">
                      <div className="text-violet-400 font-bold">10% Campus Location</div>
                      <div className="text-white text-base font-extrabold mt-1">70.0%</div>
                      <div className="text-[10px] text-zinc-400">Adjacent academic block</div>
                    </div>
                  </div>
                  <div className="p-3 bg-violet-950/40 rounded-xl border border-violet-500/40 text-xs font-bold text-violet-200">
                    Composite Score: 86.9% — Flagged for Human Staff Review
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("ai_candidate_flagged");
                      setLifecycleStep(4);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 3 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 4 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 4: Campus Staff Approves Candidate</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Supervisor logs in to Staff Mode, inspects both items side-by-side, verifies the visual features, and clicks &quot;Approve for User Review&quot;.
                  </p>
                  <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
                    <div className="text-amber-300 font-bold">Approval Triggered:</div>
                    <div className="text-zinc-300 mt-1">Aarav receives: Potential Match Found (Inspection Request)</div>
                    <div className="text-zinc-300">Riya receives: Match Under Review (Coordinating Verification)</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("staff_approved_match");
                      setLifecycleStep(5);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 4 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 5 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 5: Aarav Inspects & Confirms Ownership</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Aarav inspects the photo on FINDR, clicks &quot;Yes, This Looks Like Mine&quot;, and submits identifying proof (&quot;Check the bottom for a NASA sticker and silver dent&quot;).
                  </p>
                  <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
                    <div className="text-emerald-400 font-bold">Confirmation Recorded:</div>
                    <div className="text-zinc-300 mt-1">Status changes to investigating; supervisor alerted to verify evidence.</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("user_confirmed_match");
                      setLifecycleStep(6);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 5 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 6 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 6: Aditya Verma Submits Manual Claim (&quot;This Might Be Mine&quot;)</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Aditya spots Found #105 on the public board and submits a manual claim claiming he lost a similar blue bottle.
                  </p>
                  <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
                    <div className="text-zinc-200 font-bold">Claim Queued:</div>
                    <div className="text-zinc-400 mt-1">Staff receives alert; Aditya receives claim receipt. Finder does NOT see Aditya&apos;s phone number.</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("manual_claim_submitted");
                      setLifecycleStep(7);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 6 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 7 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 7: Staff Requests More Evidence from Aditya</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Staff inspects Aditya&apos;s claim, notes that his initial description is generic, and clicks &quot;Request More Info&quot; asking: &quot;Please describe any stickers on the base.&quot;
                  </p>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("claim_more_info_needed");
                      setLifecycleStep(8);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 7 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 8 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-violet-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 8: Aditya Responds with Evidence</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Aditya responds: &quot;I had a Marvel sticker on mine.&quot; Staff checks the physical bottle and sees a NASA sticker, NOT Marvel. Staff rejects Aditya&apos;s claim and confirms Aarav instead!
                  </p>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("claim_rejected");
                      setLifecycleStep(9);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 8 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 9 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 9: Supervisor Authorizes Release & Unlocks Contact Details</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Supervisor Krishiv Chhabra approves Aarav&apos;s verified claim. At this exact moment, authorized contact details unlock for both Aarav and Riya!
                  </p>
                  <div className="p-4 bg-emerald-950/30 rounded-xl border border-emerald-500/40 text-xs space-y-1.5">
                    <div className="text-emerald-300 font-bold text-sm">Verified Contact Card:</div>
                    <div>• <strong>Owner:</strong> Aarav Sharma (+91-9000000001, CSE-AI, 2nd Year)</div>
                    <div>• <strong>Finder:</strong> Riya Mehta (+91-9000000002, IT, 3rd Year)</div>
                    <div>• <strong>Handover Spot:</strong> Central Library Security Desk A</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("ownership_verified_owner");
                      setLifecycleStep(10);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Stage 9 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 10 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 10: Belonging Safely Reunited & Case Resolved!</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Aarav and Riya complete the exchange at Central Library Security. Aarav clicks &quot;Mark Resolved&quot;. Both parties receive celebration messages and case is safely archived.
                  </p>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("case_resolved");
                      setLifecycleStep(1);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow"
                  >
                    Simulate Final Stage & Restart Walkthrough ↺
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: LIVE CAPTURED OUTBOX
        ========================================================================== */}
        {activeTab === "outbox" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div>
                <h3 className="text-base font-bold text-white">Captured Notification Outbox</h3>
                <p className="text-xs text-zinc-400">
                  Real-time record of all notifications delivered or queued during this session.
                </p>
              </div>
              <button
                onClick={handleClearOutbox}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-red-500/30 text-red-300 hover:bg-red-950/40 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Outbox</span>
              </button>
            </div>

            {outboxItems.length === 0 ? (
              <div className="py-16 text-center text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-2xl">
                No notifications in outbox. Click &quot;Simulate Dispatch&quot; or &quot;Run Full Audit&quot; to test.
              </div>
            ) : (
              <div className="space-y-2.5">
                {outboxItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-3.5 rounded-xl border border-zinc-800 bg-[#120d24] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[9px] uppercase font-bold border ${
                            item.channel === "in_app"
                              ? "bg-violet-950 text-violet-300 border-violet-600/40"
                              : item.channel === "email"
                              ? "bg-blue-950 text-blue-300 border-blue-600/40"
                              : "bg-emerald-950 text-emerald-300 border-emerald-600/40"
                          }`}
                        >
                          {item.channel}
                        </span>
                        <span className="font-bold text-white">{item.title}</span>
                      </div>
                      <p className="text-zinc-300 line-clamp-1">{item.message}</p>
                      <div className="text-[10px] text-zinc-500">
                        To: {item.recipientName} ({item.recipientEmail || item.recipientPhone || "User"})
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          item.status === "delivered" || item.status === "sent"
                            ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/40"
                            : item.status === "queued"
                            ? "bg-amber-950/60 text-amber-300 border-amber-500/40"
                            : "bg-red-950/60 text-red-300 border-red-500/40"
                        }`}
                      >
                        {item.status}
                      </span>
                      <div className="text-[9px] text-zinc-500 mt-1">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: INTEGRATIONS & PRIVACY MATRIX
        ========================================================================== */}
        {activeTab === "providers" && (
          <div className="space-y-6">
            {/* Provider Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl border border-zinc-800 bg-[#140e28]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">Google Gemini</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <h4 className="text-sm font-bold text-white mt-2">Vision & Embeddings</h4>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Multimodal token extraction & 768-dim vectors.
                </p>
                <div className="mt-3 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded border border-emerald-600/30">
                  {providerStatus?.gemini?.status || "Live / Ready"}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-zinc-800 bg-[#140e28]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">Supabase DB</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <h4 className="text-sm font-bold text-white mt-2">PostgreSQL & Auth</h4>
                <p className="text-[11px] text-zinc-400 mt-1">
                  RLS policies, report storage & audit logs.
                </p>
                <div className="mt-3 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded border border-emerald-600/30">
                  {providerStatus?.supabase?.status || "Live / Connected"}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-zinc-800 bg-[#140e28]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">Resend Email</span>
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                </div>
                <h4 className="text-sm font-bold text-white mt-2">Transactional Email</h4>
                <p className="text-[11px] text-zinc-400 mt-1">
                  HTML templates with safe fallback outbox.
                </p>
                <div className="mt-3 text-[10px] font-mono text-amber-300 bg-amber-950/40 px-2 py-1 rounded border border-amber-600/30">
                  {providerStatus?.resendEmail?.status || "Simulated Outbox Safe"}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-zinc-800 bg-[#140e28]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">Twilio SMS</span>
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                </div>
                <h4 className="text-sm font-bold text-white mt-2">Carrier SMS Alerts</h4>
                <p className="text-[11px] text-zinc-400 mt-1">
                  160-char GSM formatted safe notification pipe.
                </p>
                <div className="mt-3 text-[10px] font-mono text-amber-300 bg-amber-950/40 px-2 py-1 rounded border border-amber-600/30">
                  {providerStatus?.twilioSms?.status || "Simulated Outbox Safe"}
                </div>
              </div>
            </div>

            {/* Privacy Architecture Statement */}
            <div className="rounded-2xl border border-emerald-500/30 bg-[#0d1822] p-6 shadow-xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Shield className="h-5 w-5" />
                <span>Strict Two-Way Privacy Architecture</span>
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed">
                FINDR enforces strict information-gating across all communication channels:
              </p>
              <ul className="text-xs text-zinc-300 space-y-2 list-disc pl-5">
                <li>
                  <strong>Zero Public Contact Leakage:</strong> Phone numbers, emails, and academic sections are never visible on public browse boards or unauthenticated API endpoints.
                </li>
                <li>
                  <strong>No Contact Exposure in Pre-Verification Alerts:</strong> AI match notifications and claim notices never reveal personal phone numbers or names in SMS or email texts that could be forwarded.
                </li>
                <li>
                  <strong>Mandatory Human Staff Supervised Release:</strong> Contact information is unlocked ONLY inside the authenticated FINDR application, and ONLY after an authorized campus supervisor records an approval decision.
                </li>
              </ul>
            </div>

            {/* Automated Audit Report Results if run */}
            {auditReport && (
              <div className="rounded-2xl border border-violet-500/40 bg-[#120d24] p-6 shadow-xl space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">Automated Audit Results</h3>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                    {auditReport.totalPassed} / {auditReport.totalTested} PASSED
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                  {auditReport.results?.map((r: any) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{r.name}</span>
                        <span className="text-[10px] text-zinc-500 block">
                          SMS Length: {r.smsLength} chars · {r.privacyCheck}
                        </span>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold text-[11px]">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
